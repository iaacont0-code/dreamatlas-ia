ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS provider text,
  ADD COLUMN IF NOT EXISTS last_login timestamptz;

CREATE INDEX IF NOT EXISTS profiles_user_id_idx ON profiles (user_id);
