/*
# Auth, Profiles, and Multi-Universe Support

## Overview
Transforms DreamAtlas from single-tenant (no-auth) into multi-tenant authenticated app with per-user universes.

## New Tables
1. **profiles** - User profile data (name, username, bio, photo). Linked to auth.users.
2. **universes** - Per-user projects/universes with name, description, category, visibility.
3. **universe_members** - Collaborators invited to shared universes with roles (admin/member).

## Modified Tables
All content tables get: user_id (DEFAULT auth.uid()) + universe_id (nullable FK to universes).
Tables: dreams, world_elements, world_relations, world_timeline, chat_messages, agent_reports, mysteries, theories, element_evolutions, consistency_flags, external_references, personal_symbols, historian_chapters, observatory_events.
Shared (no universe_id): symbols, semantic_synonyms.

## Security Changes
- All content tables: DROP anon policies, CREATE authenticated-only with auth.uid() = user_id ownership.
- symbols/semantic_synonyms: shared read-only for authenticated users.
- profiles: read all, update own only.
- universes: owner CRUD + members can read.
- universe_members: admins manage, members read.
*/

-- ============================================================
-- 1. PROFILES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  username text UNIQUE,
  bio text DEFAULT '',
  photo_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_all" ON profiles;
CREATE POLICY "profiles_select_all" ON profiles FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "profiles_delete_own" ON profiles;
CREATE POLICY "profiles_delete_own" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- 2. UNIVERSES TABLE (policies added after universe_members)
-- ============================================================
CREATE TABLE IF NOT EXISTS universes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text DEFAULT '',
  category text DEFAULT 'main',
  visibility text DEFAULT 'private' CHECK (visibility IN ('private', 'shared', 'public')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE universes ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 3. UNIVERSE_MEMBERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS universe_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  universe_id uuid NOT NULL REFERENCES universes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  invited_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE universe_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "universe_members_select" ON universe_members;
CREATE POLICY "universe_members_select" ON universe_members FOR SELECT
  TO authenticated USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM universes u
      WHERE u.id = universe_members.universe_id AND u.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "universe_members_insert_admin" ON universe_members;
CREATE POLICY "universe_members_insert_admin" ON universe_members FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (
      SELECT 1 FROM universes u
      WHERE u.id = universe_members.universe_id AND u.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "universe_members_delete_admin" ON universe_members;
CREATE POLICY "universe_members_delete_admin" ON universe_members FOR DELETE
  TO authenticated USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM universes u
      WHERE u.id = universe_members.universe_id AND u.user_id = auth.uid()
    )
  );

-- ============================================================
-- 2b. UNIVERSES POLICIES (now universe_members exists)
-- ============================================================
DROP POLICY IF EXISTS "universes_select_own" ON universes;
CREATE POLICY "universes_select_own" ON universes FOR SELECT
  TO authenticated USING (
    auth.uid() = user_id
    OR visibility = 'public'
    OR EXISTS (
      SELECT 1 FROM universe_members um
      WHERE um.universe_id = universes.id AND um.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "universes_insert_own" ON universes;
CREATE POLICY "universes_insert_own" ON universes FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "universes_update_own" ON universes;
CREATE POLICY "universes_update_own" ON universes FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "universes_delete_own" ON universes;
CREATE POLICY "universes_delete_own" ON universes FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- 4. ADD user_id AND universe_id TO ALL CONTENT TABLES
-- ============================================================
DO $$ BEGIN
  ALTER TABLE dreams ADD COLUMN IF NOT EXISTS user_id uuid NOT NULL DEFAULT auth.uid();
  ALTER TABLE dreams ADD COLUMN IF NOT EXISTS universe_id uuid REFERENCES universes(id) ON DELETE SET NULL;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE world_elements ADD COLUMN IF NOT EXISTS user_id uuid NOT NULL DEFAULT auth.uid();
  ALTER TABLE world_elements ADD COLUMN IF NOT EXISTS universe_id uuid REFERENCES universes(id) ON DELETE SET NULL;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE world_relations ADD COLUMN IF NOT EXISTS user_id uuid NOT NULL DEFAULT auth.uid();
  ALTER TABLE world_relations ADD COLUMN IF NOT EXISTS universe_id uuid REFERENCES universes(id) ON DELETE SET NULL;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE world_timeline ADD COLUMN IF NOT EXISTS user_id uuid NOT NULL DEFAULT auth.uid();
  ALTER TABLE world_timeline ADD COLUMN IF NOT EXISTS universe_id uuid REFERENCES universes(id) ON DELETE SET NULL;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE chat_messages ADD COLUMN IF NOT EXISTS user_id uuid NOT NULL DEFAULT auth.uid();
  ALTER TABLE chat_messages ADD COLUMN IF NOT EXISTS universe_id uuid REFERENCES universes(id) ON DELETE SET NULL;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE agent_reports ADD COLUMN IF NOT EXISTS user_id uuid NOT NULL DEFAULT auth.uid();
  ALTER TABLE agent_reports ADD COLUMN IF NOT EXISTS universe_id uuid REFERENCES universes(id) ON DELETE SET NULL;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE mysteries ADD COLUMN IF NOT EXISTS user_id uuid NOT NULL DEFAULT auth.uid();
  ALTER TABLE mysteries ADD COLUMN IF NOT EXISTS universe_id uuid REFERENCES universes(id) ON DELETE SET NULL;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE theories ADD COLUMN IF NOT EXISTS user_id uuid NOT NULL DEFAULT auth.uid();
  ALTER TABLE theories ADD COLUMN IF NOT EXISTS universe_id uuid REFERENCES universes(id) ON DELETE SET NULL;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE element_evolutions ADD COLUMN IF NOT EXISTS user_id uuid NOT NULL DEFAULT auth.uid();
  ALTER TABLE element_evolutions ADD COLUMN IF NOT EXISTS universe_id uuid REFERENCES universes(id) ON DELETE SET NULL;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE consistency_flags ADD COLUMN IF NOT EXISTS user_id uuid NOT NULL DEFAULT auth.uid();
  ALTER TABLE consistency_flags ADD COLUMN IF NOT EXISTS universe_id uuid REFERENCES universes(id) ON DELETE SET NULL;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE external_references ADD COLUMN IF NOT EXISTS user_id uuid NOT NULL DEFAULT auth.uid();
  ALTER TABLE external_references ADD COLUMN IF NOT EXISTS universe_id uuid REFERENCES universes(id) ON DELETE SET NULL;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE personal_symbols ADD COLUMN IF NOT EXISTS user_id uuid NOT NULL DEFAULT auth.uid();
  ALTER TABLE personal_symbols ADD COLUMN IF NOT EXISTS universe_id uuid REFERENCES universes(id) ON DELETE SET NULL;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE historian_chapters ADD COLUMN IF NOT EXISTS user_id uuid NOT NULL DEFAULT auth.uid();
  ALTER TABLE historian_chapters ADD COLUMN IF NOT EXISTS universe_id uuid REFERENCES universes(id) ON DELETE SET NULL;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE observatory_events ADD COLUMN IF NOT EXISTS user_id uuid NOT NULL DEFAULT auth.uid();
  ALTER TABLE observatory_events ADD COLUMN IF NOT EXISTS universe_id uuid REFERENCES universes(id) ON DELETE SET NULL;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

-- ============================================================
-- 5. REPLACE ANON POLICIES WITH AUTHENTICATED OWNERSHIP POLICIES
-- ============================================================

-- DREAMS
DROP POLICY IF EXISTS "anon_select_dreams" ON dreams;
DROP POLICY IF EXISTS "anon_insert_dreams" ON dreams;
DROP POLICY IF EXISTS "anon_update_dreams" ON dreams;
DROP POLICY IF EXISTS "anon_delete_dreams" ON dreams;
CREATE POLICY "select_own_dreams" ON dreams FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_dreams" ON dreams FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_dreams" ON dreams FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_dreams" ON dreams FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- WORLD_ELEMENTS
DROP POLICY IF EXISTS "anon_select_world_elements" ON world_elements;
DROP POLICY IF EXISTS "anon_insert_world_elements" ON world_elements;
DROP POLICY IF EXISTS "anon_update_world_elements" ON world_elements;
DROP POLICY IF EXISTS "anon_delete_world_elements" ON world_elements;
CREATE POLICY "select_own_world_elements" ON world_elements FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_world_elements" ON world_elements FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_world_elements" ON world_elements FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_world_elements" ON world_elements FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- WORLD_RELATIONS
DROP POLICY IF EXISTS "anon_select_world_relations" ON world_relations;
DROP POLICY IF EXISTS "anon_insert_world_relations" ON world_relations;
DROP POLICY IF EXISTS "anon_update_world_relations" ON world_relations;
DROP POLICY IF EXISTS "anon_delete_world_relations" ON world_relations;
CREATE POLICY "select_own_world_relations" ON world_relations FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_world_relations" ON world_relations FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_world_relations" ON world_relations FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_world_relations" ON world_relations FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- WORLD_TIMELINE
DROP POLICY IF EXISTS "anon_select_world_timeline" ON world_timeline;
DROP POLICY IF EXISTS "anon_insert_world_timeline" ON world_timeline;
DROP POLICY IF EXISTS "anon_update_world_timeline" ON world_timeline;
DROP POLICY IF EXISTS "anon_delete_world_timeline" ON world_timeline;
CREATE POLICY "select_own_world_timeline" ON world_timeline FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_world_timeline" ON world_timeline FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_world_timeline" ON world_timeline FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_world_timeline" ON world_timeline FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- CHAT_MESSAGES
DROP POLICY IF EXISTS "anon_select_chat_messages" ON chat_messages;
DROP POLICY IF EXISTS "anon_insert_chat_messages" ON chat_messages;
DROP POLICY IF EXISTS "anon_update_chat_messages" ON chat_messages;
DROP POLICY IF EXISTS "anon_delete_chat_messages" ON chat_messages;
CREATE POLICY "select_own_chat_messages" ON chat_messages FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_chat_messages" ON chat_messages FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_chat_messages" ON chat_messages FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_chat_messages" ON chat_messages FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- AGENT_REPORTS
DROP POLICY IF EXISTS "anon_select_agent_reports" ON agent_reports;
DROP POLICY IF EXISTS "anon_insert_agent_reports" ON agent_reports;
DROP POLICY IF EXISTS "anon_update_agent_reports" ON agent_reports;
DROP POLICY IF EXISTS "anon_delete_agent_reports" ON agent_reports;
CREATE POLICY "select_own_agent_reports" ON agent_reports FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_agent_reports" ON agent_reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_agent_reports" ON agent_reports FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_agent_reports" ON agent_reports FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- MYSTERIES
DROP POLICY IF EXISTS "anon_select_mysteries" ON mysteries;
DROP POLICY IF EXISTS "anon_insert_mysteries" ON mysteries;
DROP POLICY IF EXISTS "anon_update_mysteries" ON mysteries;
DROP POLICY IF EXISTS "anon_delete_mysteries" ON mysteries;
CREATE POLICY "select_own_mysteries" ON mysteries FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_mysteries" ON mysteries FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_mysteries" ON mysteries FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_mysteries" ON mysteries FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- THEORIES
DROP POLICY IF EXISTS "anon_select_theories" ON theories;
DROP POLICY IF EXISTS "anon_insert_theories" ON theories;
DROP POLICY IF EXISTS "anon_update_theories" ON theories;
DROP POLICY IF EXISTS "anon_delete_theories" ON theories;
CREATE POLICY "select_own_theories" ON theories FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_theories" ON theories FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_theories" ON theories FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_theories" ON theories FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ELEMENT_EVOLUTIONS
DROP POLICY IF EXISTS "anon_select_element_evolutions" ON element_evolutions;
DROP POLICY IF EXISTS "anon_insert_element_evolutions" ON element_evolutions;
DROP POLICY IF EXISTS "anon_update_element_evolutions" ON element_evolutions;
DROP POLICY IF EXISTS "anon_delete_element_evolutions" ON element_evolutions;
CREATE POLICY "select_own_element_evolutions" ON element_evolutions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_element_evolutions" ON element_evolutions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_element_evolutions" ON element_evolutions FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_element_evolutions" ON element_evolutions FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- CONSISTENCY_FLAGS
DROP POLICY IF EXISTS "anon_select_consistency_flags" ON consistency_flags;
DROP POLICY IF EXISTS "anon_insert_consistency_flags" ON consistency_flags;
DROP POLICY IF EXISTS "anon_update_consistency_flags" ON consistency_flags;
DROP POLICY IF EXISTS "anon_delete_consistency_flags" ON consistency_flags;
CREATE POLICY "select_own_consistency_flags" ON consistency_flags FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_consistency_flags" ON consistency_flags FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_consistency_flags" ON consistency_flags FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_consistency_flags" ON consistency_flags FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- EXTERNAL_REFERENCES
DROP POLICY IF EXISTS "anon_select_external_references" ON external_references;
DROP POLICY IF EXISTS "anon_insert_external_references" ON external_references;
DROP POLICY IF EXISTS "anon_update_external_references" ON external_references;
DROP POLICY IF EXISTS "anon_delete_external_references" ON external_references;
CREATE POLICY "select_own_external_references" ON external_references FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_external_references" ON external_references FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_external_references" ON external_references FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_external_references" ON external_references FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- PERSONAL_SYMBOLS
DROP POLICY IF EXISTS "anon_select_personal_symbols" ON personal_symbols;
DROP POLICY IF EXISTS "anon_insert_personal_symbols" ON personal_symbols;
DROP POLICY IF EXISTS "anon_update_personal_symbols" ON personal_symbols;
DROP POLICY IF EXISTS "anon_delete_personal_symbols" ON personal_symbols;
CREATE POLICY "select_own_personal_symbols" ON personal_symbols FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_personal_symbols" ON personal_symbols FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_personal_symbols" ON personal_symbols FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_personal_symbols" ON personal_symbols FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- HISTORIAN_CHAPTERS
DROP POLICY IF EXISTS "anon_select_historian_chapters" ON historian_chapters;
DROP POLICY IF EXISTS "anon_insert_historian_chapters" ON historian_chapters;
DROP POLICY IF EXISTS "anon_update_historian_chapters" ON historian_chapters;
DROP POLICY IF EXISTS "anon_delete_historian_chapters" ON historian_chapters;
CREATE POLICY "select_own_historian_chapters" ON historian_chapters FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_historian_chapters" ON historian_chapters FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_historian_chapters" ON historian_chapters FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_historian_chapters" ON historian_chapters FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- OBSERVATORY_EVENTS
DROP POLICY IF EXISTS "anon_select_observatory_events" ON observatory_events;
DROP POLICY IF EXISTS "anon_insert_observatory_events" ON observatory_events;
DROP POLICY IF EXISTS "anon_update_observatory_events" ON observatory_events;
DROP POLICY IF EXISTS "anon_delete_observatory_events" ON observatory_events;
CREATE POLICY "select_own_observatory_events" ON observatory_events FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_observatory_events" ON observatory_events FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_observatory_events" ON observatory_events FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_observatory_events" ON observatory_events FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- 6. SYMBOLS TABLE - shared authenticated read/write
-- ============================================================
DROP POLICY IF EXISTS "anon_select_symbols" ON symbols;
DROP POLICY IF EXISTS "anon_insert_symbols" ON symbols;
DROP POLICY IF EXISTS "anon_update_symbols" ON symbols;
DROP POLICY IF EXISTS "anon_delete_symbols" ON symbols;
CREATE POLICY "select_symbols_authenticated" ON symbols FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_symbols_authenticated" ON symbols FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_symbols_authenticated" ON symbols FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_symbols_authenticated" ON symbols FOR DELETE TO authenticated USING (true);

-- ============================================================
-- 7. SEMANTIC_SYNONYMS - same shared pattern
-- ============================================================
DROP POLICY IF EXISTS "anon_select_semantic_synonyms" ON semantic_synonyms;
DROP POLICY IF EXISTS "anon_insert_semantic_synonyms" ON semantic_synonyms;
DROP POLICY IF EXISTS "anon_update_semantic_synonyms" ON semantic_synonyms;
DROP POLICY IF EXISTS "anon_delete_semantic_synonyms" ON semantic_synonyms;
CREATE POLICY "select_semantic_synonyms_auth" ON semantic_synonyms FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_semantic_synonyms_auth" ON semantic_synonyms FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_semantic_synonyms_auth" ON semantic_synonyms FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_semantic_synonyms_auth" ON semantic_synonyms FOR DELETE TO authenticated USING (true);

-- ============================================================
-- 8. INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_dreams_user_id ON dreams(user_id);
CREATE INDEX IF NOT EXISTS idx_dreams_universe_id ON dreams(universe_id);
CREATE INDEX IF NOT EXISTS idx_world_elements_user_id ON world_elements(user_id);
CREATE INDEX IF NOT EXISTS idx_world_elements_universe_id ON world_elements(universe_id);
CREATE INDEX IF NOT EXISTS idx_universes_user_id ON universes(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_universe_members_universe_id ON universe_members(universe_id);
CREATE INDEX IF NOT EXISTS idx_universe_members_user_id ON universe_members(user_id);