/*
# Create Competitions System (single-tenant, no auth)

## Summary
Adds themed art competitions to the Atelier app. Competitions are challenges with a
theme, prompt, rules, and a scheduled end time. Any artwork analyzed in the studio
can be submitted to an open competition with a title and optional note. Submissions
store a snapshot of the artwork and its score so competition pages render without
joining live portfolio data.

## New Tables

### competitions
- `id` (uuid, primary key)
- `title` (text, not null) — competition name
- `theme` (text, not null) — the creative theme
- `description` (text, not null) — what the challenge is about
- `rules` (jsonb, not null, default '[]') — array of rule strings
- `token_prize` (integer, not null, default 100) — tokens awarded to the winner
- `starts_at` (timestamptz, not null, default now())
- `ends_at` (timestamptz, not null) — when the competition closes
- `created_at` (timestamptz, default now())

### competition_submissions
- `id` (uuid, primary key)
- `competition_id` (uuid, not null) — links to competitions, cascades on delete
- `portfolio_entry_id` (uuid, nullable) — links to portfolio_entries, set null on delete
- `title` (text, not null) — artwork title
- `artist_name` (text, not null, default 'Anonymous Artist') — displayed artist name
- `note` (text, default '') — optional artist statement
- `image_url` (text, not null) — snapshot of artwork image
- `skill_level` (text, not null) — snapshot of AI-assigned skill level
- `tokens_earned` (integer, not null, default 0) — snapshot of tokens the piece earned
- `medium` (text, not null, default 'none')
- `votes` (integer, not null, default 0) — community vote count
- `created_at` (timestamptz, default now())

## Security
- RLS enabled on both tables.
- Four CRUD policies per table scoped to `anon, authenticated` (single-tenant shared data).
- Explicit grants to `anon, authenticated` for both tables.

## Notes
1. Single-tenant app — no user_id, no auth dependency (matches portfolio_entries).
2. Votes are a simple counter incremented via UPDATE; users can vote once per
   submission per browser (tracked in localStorage on the client).
3. Submissions keep their own image snapshot so deleting a portfolio entry
   doesn't break a competition entry.
*/

CREATE TABLE IF NOT EXISTS competitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  theme text NOT NULL,
  description text NOT NULL,
  rules jsonb NOT NULL DEFAULT '[]'::jsonb,
  token_prize integer NOT NULL DEFAULT 100,
  starts_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS competition_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  competition_id uuid NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,
  portfolio_entry_id uuid REFERENCES portfolio_entries(id) ON DELETE SET NULL,
  title text NOT NULL,
  artist_name text NOT NULL DEFAULT 'Anonymous Artist',
  note text NOT NULL DEFAULT '',
  image_url text NOT NULL,
  skill_level text NOT NULL,
  tokens_earned integer NOT NULL DEFAULT 0,
  medium text NOT NULL DEFAULT 'none',
  votes integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_competition_submissions_competition
  ON competition_submissions (competition_id, votes DESC);

ALTER TABLE competitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE competition_submissions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON competitions TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON competition_submissions TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_competitions" ON competitions;
CREATE POLICY "anon_select_competitions"
ON competitions FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_competitions" ON competitions;
CREATE POLICY "anon_insert_competitions"
ON competitions FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_competitions" ON competitions;
CREATE POLICY "anon_update_competitions"
ON competitions FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_competitions" ON competitions;
CREATE POLICY "anon_delete_competitions"
ON competitions FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_submissions" ON competition_submissions;
CREATE POLICY "anon_select_submissions"
ON competition_submissions FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_submissions" ON competition_submissions;
CREATE POLICY "anon_insert_submissions"
ON competition_submissions FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_submissions" ON competition_submissions;
CREATE POLICY "anon_update_submissions"
ON competition_submissions FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_submissions" ON competition_submissions;
CREATE POLICY "anon_delete_submissions"
ON competition_submissions FOR DELETE
TO anon, authenticated USING (true);
