//! Validate personal learning packs without a database, network or side effects.
//! The bundled v1 JSON Schema is shared with the offline browser validator.
use serde::Serialize;
use serde_json::Value;
use std::{collections::{BTreeMap, BTreeSet}, sync::OnceLock};
use unicode_normalization::UnicodeNormalization;

pub const MAX_BYTES: usize = 2 * 1024 * 1024;
static SCHEMA: OnceLock<Value> = OnceLock::new();

type Validation<T> = Result<T, ValidationError>;

#[derive(Debug, PartialEq, Eq, Serialize)]
pub struct ValidationError {
    pub code: &'static str,
    pub path: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PackSummary {
    pub pack_id: String,
    pub version: String,
    pub title: String,
    pub questions: usize,
}

fn error(code: &'static str, path: &str) -> ValidationError {
    ValidationError { code, path: path.into() }
}

fn require(ok: bool, path: &str) -> Validation<()> {
    if ok { Ok(()) } else { Err(error("invalid_pack", path)) }
}

fn same(a: &Value, b: &Value) -> bool {
    match (a.as_f64(), b.as_f64()) {
        (Some(x), Some(y)) => x == y,
        _ => a == b,
    }
}

// Match ECMAScript whitespace so trim and the bundled \\S pattern agree with JS.
fn whitespace(c: char) -> bool {
    matches!(c, '\u{0009}'..='\u{000d}' | '\u{0020}' | '\u{00a0}' | '\u{1680}'
        | '\u{2000}'..='\u{200a}' | '\u{2028}' | '\u{2029}' | '\u{202f}' | '\u{205f}'
        | '\u{3000}' | '\u{feff}')
}

fn id_valid(s: &str) -> bool {
    let mut chars = s.bytes();
    s.len() <= 80 && chars.next().is_some_and(|c| c.is_ascii_alphanumeric())
        && chars.all(|c| c.is_ascii_alphanumeric() || matches!(c, b'.' | b'_' | b'-'))
}

fn version_valid(s: &str) -> bool {
    let mut parts = s.split('.');
    (0..3).all(|_| parts.next().is_some_and(|p| (1..=5).contains(&p.len()) && p.bytes().all(|b| b.is_ascii_digit())))
        && parts.next().is_none()
}

fn forbidden_tag(s: &str) -> bool {
    let lower = s.to_ascii_lowercase();
    ["<script", "</script", "<iframe", "</iframe"].iter().any(|tag| {
        lower.match_indices(*tag).any(|(i, _)| {
            !lower.as_bytes().get(i + tag.len()).is_some_and(|b| b.is_ascii_alphanumeric() || *b == b'_')
        })
    })
}

fn size_ok(len: usize, node: &Value, min: &str, max: &str) -> bool {
    let len = len as u64;
    len >= node[min].as_u64().unwrap_or(0) && len <= node[max].as_u64().unwrap_or(u64::MAX)
}

// Only the keywords actually used by the checked-in schema are supported.
// Fail closed if a future schema adds an unsupported constraint.
fn structural(node: &Value, value: &Value, path: &str) -> Validation<()> {
    let obj = node.as_object().ok_or_else(|| error("unsupported_schema", path))?;
    for key in obj.keys() {
        if !matches!(key.as_str(), "$schema" | "type" | "properties" | "required" | "additionalProperties"
            | "enum" | "const" | "items" | "minItems" | "maxItems" | "uniqueItems" | "minLength"
            | "maxLength" | "pattern" | "minimum" | "maximum") {
            return Err(error("unsupported_schema", path));
        }
    }
    if let Some(c) = node.get("const") { require(same(c, value), path)?; }
    if let Some(choices) = node["enum"].as_array() {
        require(choices.iter().any(|c| same(c, value)), path)?;
    }
    match node["type"].as_str() {
        Some("object") => {
            let record = value.as_object().ok_or_else(|| error("invalid_pack", path))?;
            for required in node["required"].as_array().into_iter().flatten() {
                let key = required.as_str().ok_or_else(|| error("unsupported_schema", path))?;
                require(record.contains_key(key), &format!("{path}.{key}"))?;
            }
            for (key, item) in record {
                let child = format!("{path}.{key}");
                let rule = node["properties"].get(key).ok_or_else(|| error("invalid_pack", &child))?;
                structural(rule, item, &child)?;
            }
        }
        Some("array") => {
            let items = value.as_array().ok_or_else(|| error("invalid_pack", path))?;
            require(size_ok(items.len(), node, "minItems", "maxItems"), path)?;
            if node["uniqueItems"] == Value::Bool(true) {
                // v1 uses uniqueItems only for arrays of option IDs.
                let mut seen = BTreeSet::new();
                for item in items {
                    let id = item.as_str().ok_or_else(|| error("invalid_pack", path))?;
                    require(seen.insert(id), path)?;
                }
            }
            for (i, item) in items.iter().enumerate() {
                structural(&node["items"], item, &format!("{path}[{i}]"))?;
            }
        }
        Some("string") => {
            let s = value.as_str().ok_or_else(|| error("invalid_pack", path))?;
            require(size_ok(s.chars().count(), node, "minLength", "maxLength"), path)?;
            if let Some(pattern) = node["pattern"].as_str() {
                let valid = match pattern {
                    r"^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$" => id_valid(s),
                    r"^\d{1,5}\.\d{1,5}\.\d{1,5}$" => version_valid(s),
                    r"\S" => s.chars().any(|c| !whitespace(c)),
                    _ => return Err(error("unsupported_schema", path)),
                };
                require(valid, path)?;
            }
            require(!forbidden_tag(s), path)?;
        }
        Some("integer") => {
            let n = value.as_f64().ok_or_else(|| error("invalid_pack", path))?;
            require(n.fract() == 0.0 && n.abs() <= 9_007_199_254_740_991.0
                && n >= node["minimum"].as_f64().unwrap_or(0.0)
                && n <= node["maximum"].as_f64().unwrap_or(f64::INFINITY), path)?;
        }
        None if node.get("enum").is_some() || node.get("const").is_some() => {}
        _ => return Err(error("unsupported_schema", path)),
    }
    Ok(())
}

fn rows(value: &Value) -> &[Value] { value.as_array().map_or(&[], Vec::as_slice) }

fn unique<'a>(values: impl IntoIterator<Item = &'a str>, path: &str) -> Validation<BTreeSet<&'a str>> {
    let mut seen = BTreeSet::new();
    for value in values { require(seen.insert(value), path)?; }
    Ok(seen)
}

fn text(value: &Value) -> &str { value.as_str().unwrap_or("") }

fn semantic(pack: &Value) -> Validation<()> {
    let mut lookup = BTreeMap::new();
    for table in ["sources", "concepts", "competencies", "misconceptions", "lessons", "essays", "questions"] {
        lookup.insert(table, unique(rows(&pack[table]).iter().map(|r| text(&r["id"])), &format!("{table}.id"))?);
    }
    for q in rows(&pack["questions"]) {
        let id = text(&q["id"]);
        let path = |suffix: &str| format!("{id}.{suffix}");
        let options = rows(&q["options"]);
        let ids = unique(options.iter().map(|o| text(&o["optionId"])), &path("options"))?;
        let literal = q["optionComparison"].as_str() == Some("case_sensitive");
        require(!literal || q.get("code").is_some(), &path("optionComparison"))?;
        let mut labels = BTreeSet::new();
        for option in options {
            let label = text(&option["text"]);
            let normalized = if literal { label.to_owned() } else {
                label.nfc().collect::<String>().trim_matches(whitespace).to_lowercase()
            };
            require(labels.insert(normalized), &path("options.text"))?;
        }
        let correct = rows(&q["correctOptionIds"]);
        require(correct.iter().all(|v| ids.contains(text(v))), &path("correctOptionIds"))?;
        if let Some(kind) = q["kind"].as_str() {
            require(kind == if correct.len() == 1 { "single" } else { "multiple" }, &path("kind"))?;
        }
        for (field, table) in [("sourceRefs", "sources"), ("conceptIds", "concepts"), ("prerequisiteIds", "concepts"), ("competencyIds", "competencies")] {
            require(rows(&q[field]).iter().all(|v| lookup[table].contains(text(v))), &path(field))?;
        }
        for o in options {
            require(rows(&o["misconceptionIds"]).iter().all(|v| lookup["misconceptions"].contains(text(v))), &path(text(&o["optionId"])))?;
        }
    }
    Ok(())
}

pub fn validate_pack(bytes: &[u8]) -> Validation<PackSummary> {
    if bytes.len() > MAX_BYTES { return Err(error("pack_too_large", "pack")); }
    let pack: Value = serde_json::from_slice(bytes).map_err(|_| error("invalid_json", "pack"))?;
    let schema = SCHEMA.get_or_init(|| serde_json::from_str(include_str!("../schemas/personal-questions-v1.json"))
        .expect("checked-in schema must be valid JSON"));
    structural(schema, &pack, "pack")?;
    semantic(&pack)?;
    Ok(PackSummary { pack_id: text(&pack["packId"]).into(), version: text(&pack["version"]).into(),
        title: text(&pack["title"]).into(), questions: rows(&pack["questions"]).len() })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn shared_contract_cases() {
        let cases: Value = serde_json::from_str(include_str!("../fixtures/personal-contract-cases.json")).unwrap();
        for case in rows(&cases) {
            let raw = serde_json::to_vec(&case["pack"]).unwrap();
            let actual = validate_pack(&raw).is_ok();
            assert_eq!(actual, case["valid"].as_bool().unwrap(), "{}", case["name"]);
        }
    }

    #[test]
    fn malformed_and_oversized_are_rejected() {
        assert_eq!(validate_pack(b"{").unwrap_err().code, "invalid_json");
        assert_eq!(validate_pack(&vec![b' '; MAX_BYTES + 1]).unwrap_err().code, "pack_too_large");
    }

    #[test]
    fn all_official_questions_can_be_projected_without_editing_history() {
        let official: Value = serde_json::from_str(include_str!("../content/official/intern-rev5.json")).unwrap();
        let sample: Value = serde_json::from_str(include_str!("../skills/learning-compiler/example.json")).unwrap();
        assert_eq!(rows(&official["questions"]).len(), 802);
        for q in rows(&official["questions"]) {
            let mut projected = serde_json::json!({});
            for field in ["id", "prompt", "options", "correctOptionIds", "revision", "difficulty", "teaching"] {
                if let Some(value) = q.get(field) { projected[field] = value.clone(); }
            }
            projected["kind"] = serde_json::json!(if rows(&q["correctOptionIds"]).len() == 1 { "single" } else { "multiple" });
            if !text(&q["code"]).is_empty() {
                projected["code"] = q["code"].clone();
                if q["type"] == "Đọc code" { projected["optionComparison"] = serde_json::json!("case_sensitive"); }
            }
            let mut pack = sample.clone();
            pack["questions"] = serde_json::json!([projected]);
            let result = validate_pack(&serde_json::to_vec(&pack).unwrap());
            assert!(result.is_ok(), "{}: {:?}", q["id"], result);
        }
    }
}
