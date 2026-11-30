"""Emit transactional psql input; unchanged versions can be seeded again."""
import json
from pathlib import Path
pack = json.loads(Path("content/official/intern-rev5.json").read_text())
def literal(value):
    return "'" + value.replace("'", "''") + "'"
body = literal(json.dumps(pack, ensure_ascii=False))
identity = f"{literal(pack['packId'])}, {literal(pack['version'])}"
print("BEGIN; SET LOCAL standard_conforming_strings = on;")
print(f"INSERT INTO practice_content.pack VALUES ({identity}, {body}::jsonb) ON CONFLICT DO NOTHING;")
# Verify equality inside the same transaction, including concurrent idempotent seeds.
print(f"SELECT 1 / (body = {body}::jsonb)::int FROM practice_content.pack WHERE (id, version) = ({identity});")
print("COMMIT;")
