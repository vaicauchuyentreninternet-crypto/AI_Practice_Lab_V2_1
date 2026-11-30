//! Pure adapters from versioned content JSON into Rust domain snapshots.
//! No database, clock, network, authentication or random source is accessed here.
use practice_domain::{assessment::{Exam, Item}, Error};
use serde_json::Value;
use std::collections::{BTreeMap, BTreeSet};

/// Build a pinned exam from an already validated content pack.
/// `order` is supplied by the trusted selection/shuffle layer and is persisted in the exam snapshot.
pub fn build_exam(
    pack: &Value,
    question_ids: &[String],
    order: &[String],
    weights: BTreeMap<char, u8>,
    deadline: u64,
    objective_share: u8,
    rubric_size: usize,
) -> Result<Exam, Error> {
    if pack["schemaVersion"].as_u64()!=Some(1) || pack["packId"].as_str().is_none_or(str::is_empty) || pack["title"].as_str().is_none_or(str::is_empty) {
        return Err(Error::Invalid);
    }
    let revision = pack["version"].as_str()
        .and_then(|version| version.split('.').next())
        .and_then(|major| major.parse::<u32>().ok())
        .filter(|revision| *revision > 0)
        .ok_or(Error::Invalid)?;
    if deadline == 0 || question_ids.is_empty() || question_ids.len() > 1000 {
        return Err(Error::Invalid);
    }

    let mut requested = BTreeSet::new();
    for id in question_ids {
        if id.trim().is_empty() || !requested.insert(id.as_str()) {
            return Err(Error::Invalid);
        }
    }
    let mut ordered = BTreeSet::new();
    for id in order {
        if id.trim().is_empty() || !ordered.insert(id.as_str()) {
            return Err(Error::Invalid);
        }
    }
    if requested != ordered {
        return Err(Error::Invalid);
    }

    let rows = pack["questions"].as_array().ok_or(Error::Invalid)?;
    let mut source = BTreeMap::new();
    for row in rows {
        let id = row["id"].as_str().ok_or(Error::Invalid)?;
        if source.insert(id, row).is_some() {
            return Err(Error::Invalid);
        }
    }

    let mut items = BTreeMap::new();
    for id in question_ids {
        let row = source.get(id.as_str()).ok_or(Error::Missing)?;
        let module_text = row["module"].as_str().ok_or(Error::Invalid)?;
        let mut module_chars = module_text.chars();
        let module = module_chars.next().filter(|c| matches!(*c, 'A'..='D')).ok_or(Error::Invalid)?;
        if module_chars.next().is_some() {
            return Err(Error::Invalid);
        }
        let option_rows = row["options"].as_array().ok_or(Error::Invalid)?;
        if option_rows.len() != 4 {
            return Err(Error::Invalid);
        }
        let option_ids = option_rows.iter().map(|option| {
            option["optionId"].as_str().filter(|id| !id.trim().is_empty())
                .map(str::to_owned).ok_or(Error::Invalid)
        }).collect::<Result<Vec<_>, _>>()?;
        let key_rows = row["correctOptionIds"].as_array().ok_or(Error::Invalid)?;
        let key = key_rows.iter().map(|value| {
            value.as_str().filter(|id| !id.trim().is_empty())
                .map(str::to_owned).ok_or(Error::Invalid)
        }).collect::<Result<BTreeSet<_>, _>>()?;
        if key.len() != key_rows.len() {
            return Err(Error::Invalid);
        }
        let kind = row["type"].as_str().ok_or(Error::Invalid)?;
        if (kind == "Chọn nhiều" && key.len() < 2) || (kind != "Chọn nhiều" && key.len() != 1) {
            return Err(Error::Invalid);
        }
        if items.insert(id.clone(), Item { module, option_ids, key }).is_some() {
            return Err(Error::Invalid);
        }
    }

    let exam = Exam {
        revision,
        deadline,
        share: objective_share,
        rubric_size,
        order: order.to_vec(),
        items,
        weights,
    };
    exam.validate()?;
    Ok(exam)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn official_pack() -> Value {
        serde_json::from_str(include_str!("../content/official/intern-rev5.json")).unwrap()
    }

    fn weights() -> BTreeMap<char, u8> { BTreeMap::from([('A', 50), ('C', 50)]) }

    #[test]
    fn builds_pinned_exam_with_stable_option_ids_and_order() {
        let pack = official_pack();
        let ids = vec!["A001".to_string(), "C-M01".to_string()];
        let order = vec!["C-M01".to_string(), "A001".to_string()];
        let exam = build_exam(&pack, &ids, &order, weights(), 1_900_000_000, 90, 4).unwrap();
        assert_eq!(exam.revision, 5);
        assert_eq!(exam.order, order);
        assert_eq!(exam.items["A001"].option_ids.len(), 4);
        assert_eq!(exam.items["A001"].key, BTreeSet::from(["o2".to_string()]));
        assert_eq!(exam.items["C-M01"].key, BTreeSet::from(["o0".to_string(), "o1".to_string()]));
    }

    #[test]
    fn rejects_unknown_duplicate_or_mismatched_question_order() {
        let pack = official_pack();
        let ids = vec!["A001".to_string()];
        let missing = vec!["MISSING".to_string()];
        assert_eq!(build_exam(&pack, &missing, &missing, BTreeMap::from([('A',100)]), 100, 90, 4), Err(Error::Missing));
        assert_eq!(build_exam(&pack, &["A001".into(),"A001".into()], &ids, BTreeMap::from([('A',100)]), 100, 90, 4), Err(Error::Invalid));
        assert_eq!(build_exam(&pack, &ids, &["A002".into()], BTreeMap::from([('A',100)]), 100, 90, 4), Err(Error::Invalid));
    }

    #[test]
    fn rejects_malformed_options_keys_and_module_weights() {
        let mut pack = official_pack();
        let ids = vec!["A001".to_string()];
        let order = ids.clone();
        pack["questions"][0]["options"].as_array_mut().unwrap().pop();
        assert_eq!(build_exam(&pack, &ids, &order, BTreeMap::from([('A',100)]), 100, 90, 4), Err(Error::Invalid));

        let mut pack = official_pack();
        pack["questions"][0]["correctOptionIds"] = json!(["not-an-option"]);
        assert_eq!(build_exam(&pack, &ids, &order, BTreeMap::from([('A',100)]), 100, 90, 4), Err(Error::Invalid));

        let pack = official_pack();
        assert_eq!(build_exam(&pack, &ids, &order, BTreeMap::from([('A',90)]), 100, 90, 4), Err(Error::Invalid));
    }
}
