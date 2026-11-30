BEGIN;
ALTER TABLE practice_content.pack ADD CONSTRAINT pack_identity_present CHECK ((
  jsonb_typeof(body) = 'object'
  AND jsonb_typeof(body->'packId') = 'string'
  AND jsonb_typeof(body->'version') = 'string'
  AND jsonb_typeof(body->'questions') = 'array'
) IS TRUE);
COMMIT;
