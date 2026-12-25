-- DevPrep PostgreSQL Schema (for Neon / Supabase / Vercel Postgres)
-- Safe to run multiple times (idempotent CREATE TABLE IF NOT EXISTS).
-- Run in Neon SQL Editor or via: psql "$DATABASE_URL" -f schema.postgres.sql

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  college_sub TEXT DEFAULT '',
  track TEXT DEFAULT '',
  skills TEXT DEFAULT '',
  github TEXT DEFAULT '',
  x_url TEXT DEFAULT '',
  linkedin TEXT DEFAULT '',
  portfolio TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  coding_platforms_json TEXT DEFAULT '[]',
  settings_json TEXT DEFAULT '{}',
  auth_provider TEXT DEFAULT 'email',
  avatar_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS arena_notes (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  problem_id TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, problem_id)
);

CREATE TABLE IF NOT EXISTS arena_stars (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  problem_id INTEGER NOT NULL,
  PRIMARY KEY (user_id, problem_id)
);

CREATE TABLE IF NOT EXISTS arena_submissions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  problem_id INTEGER NOT NULL,
  language TEXT NOT NULL,
  code TEXT NOT NULL,
  verdict TEXT NOT NULL,
  accepted INTEGER NOT NULL DEFAULT 0,
  runtime_ms INTEGER NOT NULL DEFAULT 25,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contests (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  platform TEXT NOT NULL DEFAULT 'LeetCode',
  contest_type TEXT NOT NULL DEFAULT 'Weekly',
  start_time_ms BIGINT NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 90,
  official_url TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'Official Schedule',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_contest_tracking (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  contest_id TEXT NOT NULL REFERENCES contests(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  join_clicked INTEGER NOT NULL DEFAULT 1,
  participation_status TEXT NOT NULL DEFAULT 'Joined',
  proof_url TEXT DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, contest_id)
);

CREATE TABLE IF NOT EXISTS user_contest_results (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  contest_id TEXT DEFAULT NULL,
  contest_name TEXT NOT NULL,
  contest_date TEXT NOT NULL,
  rank_val INTEGER,
  score_val INTEGER,
  problems_solved INTEGER NOT NULL DEFAULT 0,
  leetcode_profile_url TEXT DEFAULT '',
  verification_status TEXT NOT NULL DEFAULT 'Self-Reported / Unverified',
  rating_after INTEGER DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contest_rating_history (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  result_id INTEGER DEFAULT NULL REFERENCES user_contest_results(id) ON DELETE CASCADE,
  contest_name TEXT NOT NULL,
  contest_date TEXT NOT NULL,
  previous_rating INTEGER DEFAULT NULL,
  new_rating INTEGER NOT NULL,
  rating_change INTEGER NOT NULL DEFAULT 0,
  verification_status TEXT NOT NULL DEFAULT 'Self-Reported / Unverified',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS custom_opportunities (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL DEFAULT 'hackathon',
  title TEXT NOT NULL,
  org TEXT NOT NULL DEFAULT '',
  mode TEXT NOT NULL DEFAULT 'Online',
  timeline TEXT NOT NULL DEFAULT 'Open',
  prize_or_comp TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL DEFAULT '',
  tags_json TEXT NOT NULL DEFAULT '[]',
  summary TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS custom_problems (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'Medium',
  topics_json TEXT NOT NULL DEFAULT '[]',
  description TEXT NOT NULL DEFAULT '',
  fn_name TEXT NOT NULL DEFAULT 'solve',
  params_str TEXT NOT NULL DEFAULT 'nums',
  test_cases_json TEXT NOT NULL DEFAULT '[]',
  starter_js TEXT NOT NULL DEFAULT '',
  starter_py TEXT NOT NULL DEFAULT '',
  problem_url TEXT DEFAULT '',
  platform TEXT DEFAULT 'LeetCode',
  revision_status TEXT DEFAULT 'Need Revision',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS saved_opportunities (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opp_key TEXT NOT NULL,
  PRIMARY KEY (user_id, opp_key)
);

CREATE TABLE IF NOT EXISTS teamforge_listings (
  id TEXT PRIMARY KEY,
  creator_user_id INTEGER,
  hackathon TEXT NOT NULL,
  project TEXT NOT NULL,
  lead TEXT NOT NULL,
  current_members INTEGER NOT NULL DEFAULT 1,
  max_members INTEGER NOT NULL DEFAULT 4,
  mode TEXT NOT NULL DEFAULT 'Online',
  deadline TEXT NOT NULL DEFAULT 'Open',
  needed_roles_json TEXT NOT NULL DEFAULT '[]',
  skills_json TEXT NOT NULL DEFAULT '[]',
  description TEXT NOT NULL,
  contact TEXT DEFAULT '',
  applicants INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS teamforge_requests (
  id SERIAL PRIMARY KEY,
  listing_id TEXT NOT NULL REFERENCES teamforge_listings(id) ON DELETE CASCADE,
  applicant_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  applicant_name TEXT NOT NULL,
  role_applied TEXT NOT NULL,
  note TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (listing_id, applicant_user_id)
);

CREATE TABLE IF NOT EXISTS teamforge_invites (
  id SERIAL PRIMARY KEY,
  listing_id TEXT NOT NULL REFERENCES teamforge_listings(id) ON DELETE CASCADE,
  inviter_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  invitee_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_offered TEXT NOT NULL,
  message TEXT DEFAULT '',
  contact TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (listing_id, invitee_user_id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'hackathon',
  title TEXT NOT NULL,
  "desc" TEXT NOT NULL,
  time_label TEXT NOT NULL DEFAULT 'Just now',
  nav TEXT NOT NULL DEFAULT 'dashboard',
  unread INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skillpath_roadmaps (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  has_generated INTEGER NOT NULL DEFAULT 0,
  title TEXT DEFAULT '',
  level TEXT DEFAULT 'Beginner',
  timeline TEXT DEFAULT '4 Weeks',
  modules_json TEXT NOT NULL DEFAULT '[]',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS playground_programs (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'javascript',
  files_json TEXT NOT NULL DEFAULT '[]',
  is_saved INTEGER NOT NULL DEFAULT 1,
  last_opened_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS playground_versions (
  id SERIAL PRIMARY KEY,
  program_id TEXT NOT NULL REFERENCES playground_programs(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  version_label TEXT NOT NULL DEFAULT 'v1',
  language TEXT NOT NULL DEFAULT 'javascript',
  files_json TEXT NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS playground_challenge_progress (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_id TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'javascript',
  solved_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, challenge_id)
);

CREATE TABLE IF NOT EXISTS resume_documents (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  storage_path TEXT NOT NULL,
  extracted_text TEXT NOT NULL,
  parsed_json TEXT NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS interview_configs (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_role TEXT NOT NULL,
  interview_type TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  experience_level TEXT NOT NULL DEFAULT 'Fresher',
  skills_json TEXT NOT NULL DEFAULT '[]',
  num_questions INTEGER NOT NULL DEFAULT 5,
  language TEXT NOT NULL DEFAULT 'English',
  mode TEXT NOT NULL DEFAULT 'Text',
  company_id TEXT DEFAULT '',
  custom_topics TEXT DEFAULT '',
  interviewer_style TEXT NOT NULL DEFAULT 'Professional',
  resume_id TEXT DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS interview_sessions (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  config_id TEXT NOT NULL REFERENCES interview_configs(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'in_progress',
  current_q_index INTEGER NOT NULL DEFAULT 0,
  elapsed_seconds INTEGER NOT NULL DEFAULT 0,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ DEFAULT NULL,
  overall_score DOUBLE PRECISION DEFAULT NULL
);

CREATE TABLE IF NOT EXISTS interview_questions (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES interview_sessions(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  q_order INTEGER NOT NULL,
  category TEXT NOT NULL,
  question_text TEXT NOT NULL,
  is_followup INTEGER NOT NULL DEFAULT 0,
  coding_problem_json TEXT DEFAULT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS interview_answers (
  id TEXT PRIMARY KEY,
  question_id TEXT NOT NULL REFERENCES interview_questions(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL REFERENCES interview_sessions(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  answer_text TEXT NOT NULL DEFAULT '',
  code_text TEXT DEFAULT '',
  code_language TEXT DEFAULT '',
  execution_result_json TEXT DEFAULT NULL,
  architecture_diagram TEXT DEFAULT '',
  input_mode TEXT NOT NULL DEFAULT 'Text',
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS interview_evaluations (
  id TEXT PRIMARY KEY,
  answer_id TEXT NOT NULL REFERENCES interview_answers(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES interview_questions(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL REFERENCES interview_sessions(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  overall_q_score DOUBLE PRECISION NOT NULL DEFAULT 0,
  scores_json TEXT NOT NULL DEFAULT '{}',
  what_correct TEXT NOT NULL DEFAULT '',
  what_missing TEXT NOT NULL DEFAULT '',
  what_incorrect TEXT NOT NULL DEFAULT '',
  how_to_improve TEXT NOT NULL DEFAULT '',
  stronger_example TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS interview_reports (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL UNIQUE REFERENCES interview_sessions(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  overall_score DOUBLE PRECISION NOT NULL DEFAULT 0,
  category_scores_json TEXT NOT NULL DEFAULT '{}',
  strengths_json TEXT NOT NULL DEFAULT '[]',
  improvements_json TEXT NOT NULL DEFAULT '[]',
  weak_topics_json TEXT NOT NULL DEFAULT '[]',
  recommended_topics_json TEXT NOT NULL DEFAULT '[]',
  study_plan_json TEXT NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS preparation_plans (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source_session_id TEXT DEFAULT NULL,
  focus_topics_json TEXT NOT NULL DEFAULT '[]',
  daily_tasks_json TEXT NOT NULL DEFAULT '[]',
  weekly_goals_json TEXT NOT NULL DEFAULT '[]',
  revision_checklist_json TEXT NOT NULL DEFAULT '[]',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_interview_progress (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  total_completed INTEGER NOT NULL DEFAULT 0,
  total_practice_seconds INTEGER NOT NULL DEFAULT 0,
  streak_days INTEGER NOT NULL DEFAULT 0,
  last_practice_date TEXT DEFAULT NULL,
  badges_json TEXT NOT NULL DEFAULT '[]',
  company_progress_json TEXT NOT NULL DEFAULT '{}',
  skill_scores_json TEXT NOT NULL DEFAULT '{}',
  leaderboard_opt_in INTEGER NOT NULL DEFAULT 0,
  notif_prefs_json TEXT NOT NULL DEFAULT '{"reminders":true,"weeklySummary":true,"weakTopics":true}',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Helpful indexes for common queries
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tf_requests_listing ON teamforge_requests(listing_id);
CREATE INDEX IF NOT EXISTS idx_tf_invites_invitee ON teamforge_invites(invitee_user_id);
CREATE INDEX IF NOT EXISTS idx_tf_invites_inviter ON teamforge_invites(inviter_user_id);
CREATE INDEX IF NOT EXISTS idx_arena_submissions_user ON arena_submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_contest_tracking_user ON user_contest_tracking(user_id);
CREATE INDEX IF NOT EXISTS idx_interview_sessions_user ON interview_sessions(user_id);
