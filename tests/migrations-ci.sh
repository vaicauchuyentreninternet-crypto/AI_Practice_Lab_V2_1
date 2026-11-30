#!/bin/sh
# Use sudo for the postgres role in a disposable CI cluster; names below must be unused.
set -eu
sudo -u postgres psql -X -v ON_ERROR_STOP=1 -c 'CREATE ROLE anon' -c 'CREATE ROLE authenticated'
for database in apl_fresh apl_upgrade; do
  sudo -u postgres createdb "$database"
  apply(){ sudo -u postgres psql -X -v ON_ERROR_STOP=1 -d "$database" "$@"; }
  apply <<'SQL'
CREATE SCHEMA auth;
CREATE TABLE auth.users(id uuid PRIMARY KEY);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
$$ SELECT nullif(current_setting('test.uid',true),'')::uuid $$;
SQL
  for migration in supabase/00[1-7]_*.sql; do apply < "$migration"; done
  if [ "$database" = apl_upgrade ]; then
    apply <<'SQL'
INSERT INTO auth.users VALUES ('00000000-0000-0000-0000-000000000001');
INSERT INTO public.student_progress VALUES ('00000000-0000-0000-0000-000000000001',3,'{"history":[]}');
SQL
  fi
  apply < supabase/008_public_pack_identity.sql
  apply < supabase/009_assessment_pilot.sql
  apply <<'SQL'
DO $$
BEGIN
  BEGIN
    INSERT INTO practice_content.pack VALUES ('bad','1','{}');
    RAISE EXCEPTION 'missing fields accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  ASSERT NOT has_schema_privilege('authenticated','practice_content','USAGE');
  ASSERT NOT has_schema_privilege('anon','practice_content','USAGE');
  ASSERT NOT has_schema_privilege('anon','assessment_pilot','USAGE');
  ASSERT NOT has_schema_privilege('authenticated','assessment_pilot','USAGE');
  ASSERT NOT has_table_privilege('authenticated','assessment_pilot.session','SELECT');
  INSERT INTO assessment_pilot.session(id,owner_id,start_key,paper,marking)
    VALUES ('pilot-a','learner-a','retry','{}','{}'), ('pilot-b','learner-b','retry','{}','{}');
  BEGIN
    INSERT INTO assessment_pilot.session(id,owner_id,start_key,paper,marking)
      VALUES ('duplicate','learner-a','retry','{}','{}');
    RAISE EXCEPTION 'owner key uniqueness failed';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
  BEGIN
    UPDATE assessment_pilot.session SET reviewed_result='{}', rubric='[]', reviewed_by='r',
      reviewed_at=now() WHERE id='pilot-a';
    RAISE EXCEPTION 'review without submission accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  IF current_database() = 'apl_upgrade' THEN
    ASSERT EXISTS (SELECT FROM public.student_progress WHERE revision=3 AND profile='{"history":[]}'::jsonb);
  END IF;
END $$;
SQL
done
