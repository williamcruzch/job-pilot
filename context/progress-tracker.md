# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** Phase 1 — Foundation (complete)
**Last completed:** 04 Database Schema (InsForge tables + RLS + resumes bucket)
**Next:** 05 Profile Page — Full UI (Phase 2)

---

## Progress

### Phase 1 — Foundation

- [x] 01 Homepage
- [x] 02 Auth
- [x] 03 PostHog Initialization
- [x] 04 Database Schema

### Phase 2 — Profile Page

- [ ] 05 Profile Page — Full UI
- [ ] 06 Profile Save Logic
- [ ] 07 AI Profile Extraction from Resume
- [ ] 08 Resume PDF Generation from Profile

### Phase 3 — Find Jobs Page

- [ ] 09 Find Jobs Page — Full UI
- [ ] 10 Adzuna Job Discovery
- [ ] 11 Filter + Sort + Pagination

### Phase 4 — Job Details Page

- [ ] 12 Job Details Page — Full UI
- [ ] 13 Company Research Agent

### Phase 5 — Dashboard

- [ ] 14 Dashboard Page — Full UI
- [ ] 15 Stats Bar — Real Data
- [ ] 16 Recent Activity — Real Data
- [ ] 17 Analytics Charts — PostHog Data

---

## Decisions Made During Build

- **InsForge SDK is `@insforge/sdk` (with `/ssr` subpath), not `@insforge/ssr`**: The live MCP docs + installed package (`@insforge/sdk@1.4.0`) override the stale `@insforge/ssr` snippet in architecture.md/library-docs.md (per library-docs.md's own authority order: MCP docs > context file). `@insforge/sdk/ssr` exports `createBrowserClient` / `createServerClient` / `updateSession` / `createRefreshAuthRouter`. Both context files updated to match. Clients take a single `{ baseUrl, anonKey }` options object; server cookies adapter is `get`-only.
- **Route protection uses `proxy.ts`, not `middleware.ts`**: Next.js 16 deprecated the `middleware` convention and renamed it to `proxy` (exported function `proxy`). Verified against `node_modules/next/dist/docs`. architecture.md updated.
- **OAuth = PKCE, exchanged server-side at `/api/auth/callback`** (revised — the original client-`/callback` approach was broken): the SSR `createBrowserClient` is cookie-**read-only** — it never writes cookies (it only refreshes via `/api/auth/refresh`), and it cannot write the `httpOnly` `insforge_refresh_token` cookie at all. So a client-side `getCurrentUser()` exchange persisted nothing; `proxy.ts`'s `updateSession` then saw no tokens and bounced every login straight back to `/login`. Now: `signInWithOAuth(provider, { redirectTo: <origin>/api/auth/callback, skipBrowserRedirect: true })` returns the auth URL + PKCE `codeVerifier`; `LoginButtons` stashes the verifier in a short-lived `insforge_oauth_verifier` cookie (SameSite=Lax, survives the top-level redirect) and navigates to the provider. InsForge redirects back to the **server** route `app/api/auth/callback/route.ts` (GET, not in the proxy matcher), which reads `insforge_code` + the verifier cookie, calls `createServerClient().auth.exchangeOAuthCode(code, verifier)`, and `setAuthCookies(...)` — writing **both** the access and httpOnly refresh cookies via `Set-Cookie` — then 302s to `/dashboard`. Routing the exchange through a server endpoint (vs a client page) also means the browser client never races to consume the single-use code. Failure → `302 /login?error=oauth`, surfaced by `LoginButtons` via an `initialError` prop seeded server-side.
- **Session refresh route added**: `app/api/auth/refresh/route.ts` via `createRefreshAuthRouter` — required for the browser client's auto-refresh (default refresh URL `/api/auth/refresh`). Not in the original architecture.md folder map; added there.
- **Sign-out clears cookies via `app/api/auth/logout/route.ts`**: `auth.signOut()` only revokes the backend session + in-memory state — it cannot clear the cookies (browser client is cookie-read-only; refresh cookie is httpOnly). Left as-is, `proxy.ts` reads the still-valid access cookie and bounces the signed-out user back to `/dashboard`. The logout route calls `clearAuthCookies(response.cookies)` to expire both cookies; `AuthProvider.signOut()` calls `auth.signOut()` then POSTs to it before redirecting.
- **`updateSession` cookie cast**: Next's `RequestCookies`/`ResponseCookies` differ from the SDK's `CookieStore` only in `set()` overload shape — bridged with a single documented `as unknown as CookieStore` cast (allowed by code-standards with justification).
- **OAuth brand icons inline**: Google (official 4-color) + GitHub (currentColor) SVGs inlined in `LoginButtons.tsx` to stay dependency-free (no `lucide-react` yet, consistent with homepage). Brand logo colors are intentionally exempt from the design-token color rule.
- **Tailwind stays v4**: AGENTS.md/InsForge instructions say "use 3.4," but the repo is already on `tailwindcss@^4` with `@theme` in globals.css and the homepage was built on it. Reverting would break the shipped homepage + token system. Continuing on v4.
- **Homepage CTAs → `/login`**: Auth (02) is not built yet. All "Get Started" / "Find Your First Match" / "Start for free" CTAs point to `/login` for now. The build-plan rule (logged-in → `/dashboard`, logged-out → `/login`) is wired once auth exists.
- **Dark CTA buttons use `bg-overlay`**: The design's primary marketing buttons are near-black, not the purple accent. Used the `--color-overlay` (#111827) token with `text-surface`, `hover:bg-overlay-dark`. `bg-accent` (purple) remains the primary-button token for in-app surfaces per ui-tokens.
- **Root font switched to Inter**: `app/layout.tsx` previously used Geist (Create-Next-App default). Replaced with `Inter({ variable: "--font-sans" })` per ui-rules.
- **Homepage uses inline SVG check icons** instead of installing `lucide-react`, to keep this feature dependency-free. `lucide-react` can be added when in-app icons are needed.

---

## Notes

- **⚠️ External setup required before OAuth works end-to-end:** InsForge backend `allowedRedirectUrls` must include the **server** callback route — e.g. `http://localhost:3000/api/auth/callback` for dev and the production equivalent (the redirect URI moved from `/callback` to `/api/auth/callback` when the exchange moved server-side). Add these in the InsForge dashboard (Auth Methods) or `signInWithOAuth` redirects will be rejected. Google + GitHub providers are already enabled on the backend.
- **`/dashboard` is a minimal placeholder** (`app/dashboard/page.tsx`) added so the post-login redirect lands somewhere and the full auth round-trip (OAuth → server exchange → cookies → proxy gating) is verifiable. It shows the signed-in email + a sign-out button via `useAuth`; the real Dashboard UI is still Phase 5 (feature 14). The proxy also protects `/profile` and `/find-jobs`, which arrive in later phases.
- **Env:** `.env.local` holds `NEXT_PUBLIC_INSFORGE_URL` + `NEXT_PUBLIC_INSFORGE_ANON_KEY` (gitignored). Backend URL: `https://7j787p4a.eu-central.insforge.app`.

- **PostHog supplemental pass (2026-06-14):** added correlated server-side `sign_out` in `app/api/auth/logout/route.ts` (client forwards distinct ID + session ID via `X-POSTHOG-DISTINCT-ID` / `X-POSTHOG-SESSION-ID` headers from `AuthProvider`) and `captureException` error tracking at the auth boundaries (callback exchange failures, logout failures, client session-load failure). The four headline business events (`job_search_started`, `job_found`, `profile_completed`, `company_researched`) remain **un-instrumented** — their host features (Phases 2–5) aren't built yet. See `posthog-setup-report.md`.

- **Database Schema (04) built via InsForge CLI migrations (2026-06-14):** `migrations/20260614190210_create-core-schema.sql` creates `profiles`, `agent_runs`, `jobs`, `agent_logs`, applied with `npx @insforge/cli db migrations up --all`. Backend work now uses the **InsForge CLI + skills** (`insforge-cli`), not the MCP tools. Decisions that differ from / refine `architecture.md`:
  - **All `user_id` FKs reference `auth.users(id)`, not `profiles(id)`** — per InsForge convention (`auth.uid()` identity) and so a job/run can exist before a profile row does. `profiles.id` itself is the auth user id (`REFERENCES auth.users(id) ON DELETE CASCADE`).
  - **Lazy profile creation** — no signup trigger; the `profiles` row is upserted on first save (feature 06). Missing row ⇒ incomplete.
  - **RLS is owner-scoped, authenticated-only** (no anon) — 4 policies per table (`select`/`insert`/`update`/`delete`), keyed on `id` for `profiles`, `user_id` for the rest, using `(SELECT auth.uid())`. Matching `GRANT`s to `authenticated`.
  - **CHECK constraints** on the invariant enums: `jobs.source`, `agent_runs.status`, `agent_logs.level`. Other enum-ish text fields stay app-validated.
  - **FK cascades**: `jobs.run_id → agent_runs SET NULL` (null for URL jobs), `agent_logs.run_id → agent_runs CASCADE`, `agent_logs.job_id → jobs SET NULL`.
  - **`profiles.updated_at`** maintained by the built-in `system.update_updated_at()` trigger.
  - **`resumes` bucket is `--private`** (authenticated-only). "Own files only" is enforced at the app layer via the `resumes/{user_id}/resume.pdf` path convention + server client — InsForge exposes only public/private at the bucket level, no path-level RLS knob.

_Add notes here as the build progresses — workarounds, patterns, anything that differs from the context files._
