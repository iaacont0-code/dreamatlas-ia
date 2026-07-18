/*
# DreamAtlas AI — Advanced Modules Schema

1. Purpose
- Adds tables for the advanced modules: Dream Agent reports, Mysteries,
  Theories, element evolution tracking, and multiverse classification.

2. New Tables
- `agent_reports`: Dream Agent activity reports (connections found,
  characters updated, theories strengthened/discarded, etc.).
- `mysteries`: Unanswered questions auto-detected from dreams (e.g.
  "Who is the Umbrella Man?"), with hypotheses, evidence level, and status.
- `theories`: Registered hypotheses with probability, related dreams,
  evidence for/against, and status (new/strengthened/weakened/refuted/confirmed).
- `element_evolutions`: Timeline of changes to world elements (new power,
  alliance shift, death, resurrection, etc.) for character/place evolution.
- `consistency_flags`: Inconsistencies detected by the Consistency Engine
  (e.g. dead character appears alive), with resolution status.

3. Modified Tables
- `dreams`: adds `universe_category` column for multiverse classification
  (main, alternate, loop, parallel, broken, isolated, shared).

4. Security
- RLS enabled on all new tables.
- All tables use `TO anon, authenticated` with `USING (true)` / `WITH CHECK (true)`
  because this is a single-tenant, no-auth app with intentionally shared data.

5. Important Notes
- All new tables are idempotent (IF NOT EXISTS, DROP POLICY IF EXISTS).
- The `dreams.universe_category` column addition is wrapped in a DO block
  to be safe to re-run.
*/

-- Add universe_category to dreams
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'dreams' AND column_name = 'universe_category'
  ) THEN
    ALTER TABLE dreams ADD COLUMN universe_category text DEFAULT 'main';
  END IF;
END $$;

-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS agent_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT 'Relatório do Dream Agent',
  duration_seconds integer DEFAULT 0,
  connections_found integer DEFAULT 0,
  characters_updated integer DEFAULT 0,
  theories_strengthened integer DEFAULT 0,
  theories_discarded integer DEFAULT 0,
  symbols_related integer DEFAULT 0,
  arcs_identified integer DEFAULT 0,
  mysteries_created integer DEFAULT 0,
  inconsistencies_found integer DEFAULT 0,
  details jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE agent_reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_agent_reports" ON agent_reports;
CREATE POLICY "anon_select_agent_reports" ON agent_reports FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_agent_reports" ON agent_reports;
CREATE POLICY "anon_insert_agent_reports" ON agent_reports FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_agent_reports" ON agent_reports;
CREATE POLICY "anon_delete_agent_reports" ON agent_reports FOR DELETE
  TO anon, authenticated USING (true);

-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS mysteries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  description text DEFAULT '',
  first_appearance date,
  related_dreams uuid[] DEFAULT '{}',
  hypotheses text[] DEFAULT '{}',
  evidence_level integer DEFAULT 0 CHECK (evidence_level >= 0 AND evidence_level <= 100),
  status text DEFAULT 'open' CHECK (status IN ('open', 'partial', 'resolved')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE mysteries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_mysteries" ON mysteries;
CREATE POLICY "anon_select_mysteries" ON mysteries FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_mysteries" ON mysteries;
CREATE POLICY "anon_insert_mysteries" ON mysteries FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_mysteries" ON mysteries;
CREATE POLICY "anon_update_mysteries" ON mysteries FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_mysteries" ON mysteries;
CREATE POLICY "anon_delete_mysteries" ON mysteries FOR DELETE
  TO anon, authenticated USING (true);

-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS theories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  probability integer DEFAULT 50 CHECK (probability >= 0 AND probability <= 100),
  related_dreams uuid[] DEFAULT '{}',
  evidence_for text[] DEFAULT '{}',
  evidence_against text[] DEFAULT '{}',
  status text DEFAULT 'new' CHECK (status IN ('new', 'strengthened', 'weakened', 'refuted', 'confirmed')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE theories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_theories" ON theories;
CREATE POLICY "anon_select_theories" ON theories FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_theories" ON theories;
CREATE POLICY "anon_insert_theories" ON theories FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_theories" ON theories;
CREATE POLICY "anon_update_theories" ON theories FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_theories" ON theories;
CREATE POLICY "anon_delete_theories" ON theories FOR DELETE
  TO anon, authenticated USING (true);

-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS element_evolutions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  element_id uuid REFERENCES world_elements(id) ON DELETE CASCADE,
  change_type text NOT NULL,
  description text DEFAULT '',
  change_date date,
  related_dream uuid,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE element_evolutions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_element_evolutions" ON element_evolutions;
CREATE POLICY "anon_select_element_evolutions" ON element_evolutions FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_element_evolutions" ON element_evolutions;
CREATE POLICY "anon_insert_element_evolutions" ON element_evolutions FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_element_evolutions" ON element_evolutions;
CREATE POLICY "anon_delete_element_evolutions" ON element_evolutions FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS element_evolutions_element_idx ON element_evolutions (element_id);

-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS consistency_flags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  element_id uuid REFERENCES world_elements(id) ON DELETE CASCADE,
  flag_type text NOT NULL,
  description text DEFAULT '',
  related_dreams uuid[] DEFAULT '{}',
  resolution text DEFAULT 'open' CHECK (resolution IN ('open', 'accepted', 'corrected', 'alternate', 'ignored')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE consistency_flags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_consistency_flags" ON consistency_flags;
CREATE POLICY "anon_select_consistency_flags" ON consistency_flags FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_consistency_flags" ON consistency_flags;
CREATE POLICY "anon_insert_consistency_flags" ON consistency_flags FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_consistency_flags" ON consistency_flags;
CREATE POLICY "anon_update_consistency_flags" ON consistency_flags FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_consistency_flags" ON consistency_flags;
CREATE POLICY "anon_delete_consistency_flags" ON consistency_flags FOR DELETE
  TO anon, authenticated USING (true);