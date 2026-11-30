"""Run against the locally seeded Compose stack."""
import json
from urllib.request import urlopen, Request
from urllib.error import HTTPError
base = "http://127.0.0.1:3100"
def get(path):
    with urlopen(base + path, timeout=8) as response:
        return json.load(response)
assert get("/readyz")["ready"]
career = get("/api/v1/career/levels")
assert [level["id"] for level in career["levels"]] == ["intern", "engineer-core", "junior", "middle", "senior"]
assert career["engineerCore"]["questions"] == 800
preview_request = {
    "pack_id": "intern-rev5", "version": "5.0.0",
    "question_ids": ["A001", "C-M01"], "order": ["C-M01", "A001"],
    "module_weights": {"A": 50, "C": 50}, "deadline": 2_000_000_000,
    "objective_share": 90, "rubric_size": 4
}
preview = Request(base+"/api/v1/exams/preview", data=json.dumps(preview_request).encode(),
                  headers={"Content-Type":"application/json"})
with urlopen(preview, timeout=8) as response:
    preview_result = json.load(response)
assert preview_result["previewOnly"] and preview_result["official"] is False
assert preview_result["revision"] == 5 and preview_result["questionCount"] == 2
assert preview_result["order"] == ["C-M01", "A001"]
assert not any(key in preview_result for key in ("items", "correctOptionIds", "answerKey", "key"))
pack = next(p for p in get("/api/v1/catalog") if p["packId"] == "intern-rev5")
assert pack["count"] == 802
path = "/api/v1/packs/intern-rev5/versions/5.0.0"
with open("content/official/intern-rev5.json") as src:
    expected = json.load(src)["questions"]
items = []
for offset in range(0, 802, 50):
    items.extend(get(f"{path}?offset={offset}&limit=50"))
assert items == expected
assert get(path+"?offset=802") == []
for endpoint, code in [(path+"?limit=0",400),(path.replace("5.0.0","unknown"),404)]:
    try:
        get(endpoint)
    except HTTPError as error:
        assert error.code == code
    else:
        raise AssertionError(endpoint)
print("Readiness, Career Path policy, catalog, 802 records, pagination, missing version and limit verified.")
for q in [expected[0], next(q for q in expected if len(q["correctOptionIds"]) > 1)]:
    for picked, right in [(q["correctOptionIds"][::-1],True),([],False)]:
        req = Request(base+path+"/questions/"+q["id"]+"/check",
                      data=json.dumps({"picked":picked}).encode(),
                      headers={"Content-Type":"application/json"})
        with urlopen(req,timeout=8) as response:
            assert json.load(response)["correct"] is right

with open("fixtures/personal-contract-cases.json", encoding="utf-8") as src:
    cases = json.load(src)
for case in cases:
    req = Request(base+"/api/v1/imports/validate",
                  data=json.dumps(case["pack"], ensure_ascii=False).encode("utf-8"),
                  headers={"Content-Type": "application/json"})
    try:
        with urlopen(req, timeout=8) as response:
            assert case["valid"], case["name"]
            result = json.load(response)
            assert result["questions"] == len(case["pack"]["questions"]), case["name"]
    except HTTPError as error:
        assert not case["valid"] and error.code == 400, (case["name"], error.code)
print(f"{len(cases)} shared import cases verified over HTTP.")
