-- Feature 04 — Database Schema
-- Core tables for JobPilot: profiles, agent_runs, jobs, agent_logs.
-- All user foreign keys reference auth.users(id) per InsForge convention.
-- RLS scopes every row to its owning user; no anon access (all data is private).

-- =====================================================================
-- profiles
-- 1:1 with the auth user. id IS the auth user id (lazy-upserted on first save).
-- =====================================================================
CREATE TABLE public.profiles (
  id                  UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name           TEXT,
  email               TEXT,
  phone               TEXT,
  location            TEXT,
  current_title       TEXT,
  experience_level    TEXT,
  years_experience    INTEGER,
  skills              TEXT[],
  industries          TEXT[],
  work_experience     JSONB,
  education           JSONB,
  job_titles_seeking  TEXT[],
  remote_preference   TEXT,
  preferred_locations TEXT[],
  salary_expectation  TEXT,
  cover_letter_tone   TEXT,
  linkedin_url        TEXT,
  portfolio_url       TEXT,
  work_authorization  TEXT,
  resume_pdf_url      TEXT,
  is_complete         BOOLEAN NOT NULL DEFAULT FALSE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =====================================================================
-- agent_runs
-- One row per Find Jobs search.
-- =====================================================================
CREATE TABLE public.agent_runs (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status             TEXT NOT NULL DEFAULT 'running'
                       CHECK (status IN ('running', 'completed', 'failed')),
  job_title_searched TEXT,
  location_searched  TEXT,
  jobs_found         INTEGER NOT NULL DEFAULT 0,
  started_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at       TIMESTAMPTZ
);

CREATE INDEX idx_agent_runs_user_id ON public.agent_runs(user_id);

-- =====================================================================
-- jobs
-- Discovered + scored jobs. run_id null for URL-sourced jobs.
-- =====================================================================
CREATE TABLE public.jobs (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id             UUID REFERENCES public.agent_runs(id) ON DELETE SET NULL,
  user_id            UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source             TEXT NOT NULL CHECK (source IN ('search', 'url')),
  source_url         TEXT,
  external_apply_url TEXT,
  title              TEXT,
  company            TEXT,
  location           TEXT,
  salary             TEXT,
  job_type           TEXT,
  about_role         TEXT,
  responsibilities   TEXT[],
  requirements       TEXT[],
  nice_to_have       TEXT[],
  benefits           TEXT[],
  about_company      TEXT,
  match_score        INTEGER,
  match_reason       TEXT,
  matched_skills     TEXT[],
  missing_skills     TEXT[],
  company_research   JSONB,
  found_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_jobs_user_id ON public.jobs(user_id);
CREATE INDEX idx_jobs_run_id ON public.jobs(run_id);
CREATE INDEX idx_jobs_user_found_at ON public.jobs(user_id, found_at DESC);
CREATE INDEX idx_jobs_user_match_score ON public.jobs(user_id, match_score DESC);

-- =====================================================================
-- agent_logs
-- Human-readable per-run log entries.
-- =====================================================================
CREATE TABLE public.agent_logs (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id     UUID REFERENCES public.agent_runs(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message    TEXT,
  level      TEXT NOT NULL DEFAULT 'info'
               CHECK (level IN ('info', 'success', 'warning', 'error')),
  job_id     UUID REFERENCES public.jobs(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_agent_logs_user_id ON public.agent_logs(user_id);
CREATE INDEX idx_agent_logs_run_id ON public.agent_logs(run_id);
CREATE INDEX idx_agent_logs_job_id ON public.agent_logs(job_id);

-- =====================================================================
-- updated_at maintenance (profiles is the only table with updated_at)
-- =====================================================================
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION system.update_updated_at();

-- =====================================================================
-- Row Level Security — every table owner-scoped, authenticated only.
-- =====================================================================
ALTER TABLE public.profiles   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_logs ENABLE ROW LEVEL SECURITY;

-- profiles (keyed on id, which is the auth user id)
CREATE POLICY "profiles owner select" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()));
CREATE POLICY "profiles owner insert" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (id = (SELECT auth.uid()));
CREATE POLICY "profiles owner update" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));
CREATE POLICY "profiles owner delete" ON public.profiles
  FOR DELETE TO authenticated
  USING (id = (SELECT auth.uid()));

-- agent_runs (keyed on user_id)
CREATE POLICY "agent_runs owner select" ON public.agent_runs
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));
CREATE POLICY "agent_runs owner insert" ON public.agent_runs
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "agent_runs owner update" ON public.agent_runs
  FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "agent_runs owner delete" ON public.agent_runs
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- jobs (keyed on user_id)
CREATE POLICY "jobs owner select" ON public.jobs
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));
CREATE POLICY "jobs owner insert" ON public.jobs
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "jobs owner update" ON public.jobs
  FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "jobs owner delete" ON public.jobs
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- agent_logs (keyed on user_id)
CREATE POLICY "agent_logs owner select" ON public.agent_logs
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));
CREATE POLICY "agent_logs owner insert" ON public.agent_logs
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "agent_logs owner update" ON public.agent_logs
  FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "agent_logs owner delete" ON public.agent_logs
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- =====================================================================
-- SQL privileges (policies decide rows; grants decide operations).
-- All tables are authenticated-only; no anon access.
-- =====================================================================
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles   TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agent_runs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.jobs       TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agent_logs TO authenticated;
