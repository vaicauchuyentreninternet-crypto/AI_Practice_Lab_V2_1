-- Public practice material only. No access from Supabase client roles.
CREATE SCHEMA IF NOT EXISTS practice_content;
CREATE TABLE practice_content.pack (
    id text NOT NULL,
    version text NOT NULL,
    body jsonb NOT NULL,
    PRIMARY KEY(id,version),
    CHECK (body->>'packId' = id AND body->>'version' = version),
    CHECK (jsonb_typeof(body->'questions') = 'array')
);
REVOKE ALL ON SCHEMA practice_content FROM PUBLIC;
