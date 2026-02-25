-- Run this in Supabase → SQL Editor → New Query
-- Creates the quiz_results table with appropriate types and permissions

create table if not exists quiz_results (
  id                bigserial primary key,
  completed_at      timestamptz not null default now(),
  dominant_emotion  text,
  emotion_counts    jsonb,
  seek_count        integer default 0,
  share_count       integer default 0,
  avoid_count       integer default 0,
  discuss_count     integer default 0,
  act_count         integer default 0,
  raw_answers       jsonb,
  referrer          text
);

-- Index for dashboard queries
create index if not exists quiz_results_completed_at_idx
  on quiz_results(completed_at desc);

create index if not exists quiz_results_dominant_idx
  on quiz_results(dominant_emotion);

-- Row Level Security: allow anonymous inserts (quiz takers)
-- but block all reads via anon key (only your service role / dashboard can read)
alter table quiz_results enable row level security;

-- Policy: anyone can INSERT (quiz submission)
create policy "Allow anonymous inserts"
  on quiz_results for insert
  to anon
  with check (true);

-- Policy: NO anon reads — admin dashboard uses service role key via Supabase UI
-- If you want the /admin dashboard to read via anon key, run this instead:
-- create policy "Allow anon reads"
--   on quiz_results for select
--   to anon using (true);
-- Then make sure your admin URL is not publicly discoverable.

-- To allow the admin dashboard to read results via the anon key
-- (simpler, fine for low-stakes use), uncomment the block above
-- and comment out this note.
