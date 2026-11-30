"""Independent fixture oracle. This script does not run Rust."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1] / "domain"
config = json.loads((root / "career-levels.json").read_text())
assert [level["group"] for level in config["levels"]] == [
    "Foundation", "Applied Engineering", "Applied Engineering",
    "Production & Architecture", "Production & Architecture",
]
policy = config["engineerCore"]
cases = json.loads((root / "fixtures/career-cases.json").read_text())
for case in cases:
    expected = all([
        case["mastered"] == policy["questions"],
        case["lessons"] == 18,
        case["labs"] >= policy["labPercent"],
        case["final"] is not None and case["final"] >= policy["examMin"],
    ])
    assert case["eligible"] == expected, case["case"]
print(f"{len(cases)} career fixtures consistent with policy v{config['version']}")
