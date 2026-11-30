-- Private pilot only: no browser roles, no endpoint, no changes to legacy scoring.
BEGIN;
CREATE SCHEMA IF NOT EXISTS assessment_pilot;
REVOKE ALL ON SCHEMA assessment_pilot FROM PUBLIC, anon, authenticated;
CREATE TABLE assessment_pilot.session (
    id text PRIMARY KEY CHECK (length(id) BETWEEN 1 AND 128),
    owner_id text NOT NULL CHECK (length(owner_id) BETWEEN 1 AND 128),
    start_key text NOT NULL CHECK (length(start_key) BETWEEN 1 AND 128),
    paper jsonb NOT NULL CHECK (jsonb_typeof(paper) = 'object'),
    marking jsonb NOT NULL CHECK (jsonb_typeof(marking) = 'object'),
    version bigint NOT NULL DEFAULT 0 CHECK (version >= 0),
    draft jsonb NOT NULL DEFAULT '{"answers":{},"essay":""}' CHECK (jsonb_typeof(draft) = 'object'),
    receipt jsonb CHECK (receipt IS NULL OR jsonb_typeof(receipt) = 'object'),
    reviewed_result jsonb CHECK (reviewed_result IS NULL OR jsonb_typeof(reviewed_result) = 'object'),
    rubric jsonb CHECK (rubric IS NULL OR jsonb_typeof(rubric) = 'array'),
    reviewed_by text,
    reviewed_at timestamptz,
    UNIQUE(owner_id, start_key),
    CHECK (
        (reviewed_result IS NULL AND rubric IS NULL AND reviewed_by IS NULL AND reviewed_at IS NULL)
        OR (receipt IS NOT NULL AND reviewed_result IS NOT NULL AND rubric IS NOT NULL
            AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL)
    )
);
CREATE TABLE assessment_pilot.reviewer_assignment (
    session_id text PRIMARY KEY REFERENCES assessment_pilot.session(id) ON DELETE CASCADE,
    reviewer_id text NOT NULL CHECK(length(reviewer_id) BETWEEN 1 AND 128)
);
REVOKE ALL ON ALL TABLES IN SCHEMA assessment_pilot FROM PUBLIC, anon, authenticated;
COMMIT;
