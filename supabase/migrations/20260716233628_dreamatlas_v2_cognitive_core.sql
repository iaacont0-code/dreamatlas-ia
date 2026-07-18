/*
# DreamAtlas AI — V2 Cognitive Core Schema

1. Purpose
- Adds tables for the V2 expansion: external references, personal symbols,
  historian chapters, observatory events, and semantic synonyms.

2. New Tables
- `external_references`: Real-world references detected in dreams (movies,
  games, cities, mythologies, etc.) — kept separate from user-created world
  elements per the "dual knowledge base" requirement.
- `personal_symbols`: Symbols discovered as personally significant to the user
  (not the general symbol bank), with occurrence count and change tracking.
- `historian_chapters`: Auto-written era chapters by the Historian module.
- `observatory_events`: Activity feed of discoveries, changes, and milestones.
- `semantic_synonyms`: User-learned synonym groups for semantic memory.

3. Security
- RLS enabled on all new tables.
- All tables use `TO anon, authenticated` with `USING (true)` / `WITH CHECK (true)`
  because this is a single-tenant, no-auth app with intentionally shared data.

4. Important Notes
- All new tables are idempotent (IF NOT EXISTS, DROP POLICY IF EXISTS).
- external_references has a `confidence` column (0-100) for identification trust.
- personal_symbols tracks changes_over_time as text array.
*/

-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS external_references (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  origin text DEFAULT '',
  description text DEFAULT '',
  first_appearance date,
  appearance_count integer DEFAULT 1,
  related_dreams uuid[] DEFAULT '{}',
  related_characters text[] DEFAULT '{}',
  related_objects text[] DEFAULT '{}',
  related_places text[] DEFAULT '{}',
  confidence integer DEFAULT 50 CHECK (confidence >= 0 AND confidence <= 100),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE external_references ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_external_references" ON external_references;
CREATE POLICY "anon_select_external_references" ON external_references FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_external_references" ON external_references;
CREATE POLICY "anon_insert_external_references" ON external_references FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_external_references" ON external_references;
CREATE POLICY "anon_update_external_references" ON external_references FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_external_references" ON external_references;
CREATE POLICY "anon_delete_external_references" ON external_references FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS external_references_name_idx ON external_references (name);

-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS personal_symbols (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  symbol text NOT NULL UNIQUE,
  occurrence_count integer DEFAULT 1,
  first_appearance date,
  last_appearance date,
  changes_over_time text[] DEFAULT '{}',
  possible_interpretations text[] DEFAULT '{}',
  confidence integer DEFAULT 50 CHECK (confidence >= 0 AND confidence <= 100),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE personal_symbols ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_personal_symbols" ON personal_symbols;
CREATE POLICY "anon_select_personal_symbols" ON personal_symbols FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_personal_symbols" ON personal_symbols;
CREATE POLICY "anon_insert_personal_symbols" ON personal_symbols FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_personal_symbols" ON personal_symbols;
CREATE POLICY "anon_update_personal_symbols" ON personal_symbols FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_personal_symbols" ON personal_symbols;
CREATE POLICY "anon_delete_personal_symbols" ON personal_symbols FOR DELETE
  TO anon, authenticated USING (true);

-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS historian_chapters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  era text NOT NULL,
  title text NOT NULL,
  content text DEFAULT '',
  sort_order integer DEFAULT 0,
  related_dreams uuid[] DEFAULT '{}',
  auto_generated boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE historian_chapters ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_historian_chapters" ON historian_chapters;
CREATE POLICY "anon_select_historian_chapters" ON historian_chapters FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_historian_chapters" ON historian_chapters;
CREATE POLICY "anon_insert_historian_chapters" ON historian_chapters FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_historian_chapters" ON historian_chapters;
CREATE POLICY "anon_update_historian_chapters" ON historian_chapters FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_historian_chapters" ON historian_chapters;
CREATE POLICY "anon_delete_historian_chapters" ON historian_chapters FOR DELETE
  TO anon, authenticated USING (true);

-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS observatory_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  title text NOT NULL,
  description text DEFAULT '',
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE observatory_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_observatory_events" ON observatory_events;
CREATE POLICY "anon_select_observatory_events" ON observatory_events FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_observatory_events" ON observatory_events;
CREATE POLICY "anon_insert_observatory_events" ON observatory_events FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_observatory_events" ON observatory_events;
CREATE POLICY "anon_delete_observatory_events" ON observatory_events FOR DELETE
  TO anon, authenticated USING (true);

-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS semantic_synonyms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  canonical text NOT NULL,
  synonyms text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE semantic_synonyms ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_semantic_synonyms" ON semantic_synonyms;
CREATE POLICY "anon_select_semantic_synonyms" ON semantic_synonyms FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_semantic_synonyms" ON semantic_synonyms;
CREATE POLICY "anon_insert_semantic_synonyms" ON semantic_synonyms FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_semantic_synonyms" ON semantic_synonyms;
CREATE POLICY "anon_delete_semantic_synonyms" ON semantic_synonyms FOR DELETE
  TO anon, authenticated USING (true);