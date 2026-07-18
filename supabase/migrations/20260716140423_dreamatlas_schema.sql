/*
# DreamAtlas AI — Core Schema (single-tenant, no auth)

1. Purpose
- Stores dream records, AI analysis results, a searchable symbol bank,
  DreamWorld Builder wiki elements, world relationships, timeline events,
  and chat messages.
- Single-tenant: no user_id, no auth. All data is shared across the app.

2. New Tables
- `dreams`: full dream records with title, date, text, lucidity, emotions,
  tags, people, animals, objects, colors, sounds, smells, locations, and
  the AI-generated analysis JSON.
- `symbols`: searchable symbol bank with Jungian, Freudian, mythological,
  folklore, and contemporary interpretations plus frequency tracking.
- `world_elements`: DreamWorld Builder wiki entries (characters, places,
  creatures, factions, powers, items, etc.) with rich metadata.
- `world_relations`: directed relationships between world elements
  (allies, enemies, family, organizations, conflicts).
- `world_timeline`: chronological events in the fictional universe.
- `chat_messages`: conversation history with the AI assistant.

3. Security
- RLS enabled on all tables.
- All tables use `TO anon, authenticated` with `USING (true)` / `WITH CHECK (true)`
  because this is an intentionally single-tenant, no-auth app where data is shared.

4. Important Notes
- `analysis` on dreams is a JSONB column storing the full AI analysis object.
- `metadata` on world_elements is JSONB for flexible per-type attributes.
- All timestamps default to now().
- Idempotent statements used throughout (IF NOT EXISTS, DROP POLICY IF EXISTS).
*/

CREATE TABLE IF NOT EXISTS dreams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  dream_date date NOT NULL DEFAULT CURRENT_DATE,
  dream_time time,
  is_daytime boolean DEFAULT false,
  lucidity integer DEFAULT 0 CHECK (lucidity >= 0 AND lucidity <= 10),
  sleep_quality text,
  mood text,
  body text NOT NULL DEFAULT '',
  tags text[] DEFAULT '{}',
  location text,
  people text[] DEFAULT '{}',
  animals text[] DEFAULT '{}',
  objects text[] DEFAULT '{}',
  colors text[] DEFAULT '{}',
  emotions text[] DEFAULT '{}',
  sounds text[] DEFAULT '{}',
  smells text[] DEFAULT '{}',
  key_words text[] DEFAULT '{}',
  image_url text,
  audio_url text,
  video_url text,
  analysis jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE dreams ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_dreams" ON dreams;
CREATE POLICY "anon_select_dreams" ON dreams FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_dreams" ON dreams;
CREATE POLICY "anon_insert_dreams" ON dreams FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_dreams" ON dreams;
CREATE POLICY "anon_update_dreams" ON dreams FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_dreams" ON dreams;
CREATE POLICY "anon_delete_dreams" ON dreams FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS dreams_date_idx ON dreams (dream_date DESC);
CREATE INDEX IF NOT EXISTS dreams_tags_idx ON dreams USING gin (tags);
CREATE INDEX IF NOT EXISTS dreams_emotions_idx ON dreams USING gin (emotions);

-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS symbols (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text DEFAULT '',
  jungian text DEFAULT '',
  freudian text DEFAULT '',
  mythology text DEFAULT '',
  folklore text DEFAULT '',
  other_cultures text DEFAULT '',
  spirituality text DEFAULT '',
  contemporary text DEFAULT '',
  related text[] DEFAULT '{}',
  frequency integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE symbols ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_symbols" ON symbols;
CREATE POLICY "anon_select_symbols" ON symbols FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_symbols" ON symbols;
CREATE POLICY "anon_insert_symbols" ON symbols FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_symbols" ON symbols;
CREATE POLICY "anon_update_symbols" ON symbols FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_symbols" ON symbols;
CREATE POLICY "anon_delete_symbols" ON symbols FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS symbols_name_idx ON symbols (name);

-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS world_elements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL,
  description text DEFAULT '',
  history text DEFAULT '',
  first_appearance text,
  last_appearance text,
  related_dreams uuid[] DEFAULT '{}',
  allies text[] DEFAULT '{}',
  enemies text[] DEFAULT '{}',
  goals text DEFAULT '',
  powers text[] DEFAULT '{}',
  items text[] DEFAULT '{}',
  locations text[] DEFAULT '{}',
  events text[] DEFAULT '{}',
  relationships text DEFAULT '',
  metadata jsonb DEFAULT '{}'::jsonb,
  map_x double precision,
  map_y double precision,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE world_elements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_world_elements" ON world_elements;
CREATE POLICY "anon_select_world_elements" ON world_elements FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_world_elements" ON world_elements;
CREATE POLICY "anon_insert_world_elements" ON world_elements FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_world_elements" ON world_elements;
CREATE POLICY "anon_update_world_elements" ON world_elements FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_world_elements" ON world_elements;
CREATE POLICY "anon_delete_world_elements" ON world_elements FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS world_elements_type_idx ON world_elements (type);
CREATE INDEX IF NOT EXISTS world_elements_name_idx ON world_elements (name);

-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS world_relations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id uuid REFERENCES world_elements(id) ON DELETE CASCADE,
  target_id uuid REFERENCES world_elements(id) ON DELETE CASCADE,
  relation_type text NOT NULL,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE world_relations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_world_relations" ON world_relations;
CREATE POLICY "anon_select_world_relations" ON world_relations FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_world_relations" ON world_relations;
CREATE POLICY "anon_insert_world_relations" ON world_relations FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_world_relations" ON world_relations;
CREATE POLICY "anon_update_world_relations" ON world_relations FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_world_relations" ON world_relations;
CREATE POLICY "anon_delete_world_relations" ON world_relations FOR DELETE
  TO anon, authenticated USING (true);

-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS world_timeline (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  era text NOT NULL,
  title text NOT NULL,
  description text DEFAULT '',
  sort_order integer DEFAULT 0,
  related_dreams uuid[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE world_timeline ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_world_timeline" ON world_timeline;
CREATE POLICY "anon_select_world_timeline" ON world_timeline FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_world_timeline" ON world_timeline;
CREATE POLICY "anon_insert_world_timeline" ON world_timeline FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_world_timeline" ON world_timeline;
CREATE POLICY "anon_update_world_timeline" ON world_timeline FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_world_timeline" ON world_timeline;
CREATE POLICY "anon_delete_world_timeline" ON world_timeline FOR DELETE
  TO anon, authenticated USING (true);

-- ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_chat_messages" ON chat_messages;
CREATE POLICY "anon_select_chat_messages" ON chat_messages FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_chat_messages" ON chat_messages;
CREATE POLICY "anon_insert_chat_messages" ON chat_messages FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_chat_messages" ON chat_messages;
CREATE POLICY "anon_delete_chat_messages" ON chat_messages FOR DELETE
  TO anon, authenticated USING (true);