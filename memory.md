# Memory — PostHog Supplemental Event Tracking

Last updated: 2026-06-14

## What was built

This session added supplemental PostHog tracking on top of the existing wizard-initialized setup. PostHog was already initialized (`instrumentation-client.ts`, `/ingest` reverse proxy in `next.config.ts`, `lib/posthog-server.ts` singleton, 8 auth/CTA events). This session added 4 things:

- **Server-side `sign_out` capture** in `app/api/auth/logout/route.ts` — reads `X-POSTHOG-DISTINCT-ID` / `X-POSTHOG-SESSION-ID` headers, captures `sign_out` with `{ source: "api", $session_id }`, and `captureException` in the catch.
- **Distinct-ID/session-ID forwarding** in `components/auth/AuthProvider.tsx` `signOut()` — adds the two headers to the `/api/auth/logout` fetch using `posthog.get_distinct_id()` / `get_session_id()`.
- **`captureException` on OAuth exchange failures** in `app/api/auth/callback/route.ts` (exchange-error branch + outer catch).
- **`captureException` on session-load failure** in `AuthProvider.tsx` `refresh()` (wrapped `getCurrentUser` in try/catch/finally).

Also updated `posthog-setup-report.md` (supplemental events table + pending-features table) and `context/progress-tracker.md` (note under Notes). All changes pass `tsc --noEmit` and ESLint.

## Decisions made

- **Did NOT instrument the 4 headline business events** (`job_search_started`, `job_found`, `profile_completed`, `company_researched`) — their host features (Find Jobs, Profile, Research; Phases 2–5) don't exist yet. Don't fabricate events for non-existent files. Wire these in as each feature is built.
- **No new PostHog dashboard created** — no PostHog MCP server is connected this session (only Sanity + InsForge MCP available). Prior wizard dashboard still covers auth/CTA events.

## Problems solved

- Confirmed SDK method names against node_modules: `posthog.get_distinct_id()`, `posthog.get_session_id()` (posthog-js), `captureException(error, distinctId?, props?)` (posthog-node).
- Project is only at **Phase 1** (Homepage + Auth) per `context/progress-tracker.md` — the architecture.md folder map is aspirational, most listed dirs (agent/, actions/, app/find-jobs, app/profile, app/api/agent) do NOT exist yet.

## Current state

Code compiles and lints clean. The critical correlation bug (#4) from the `/review` is **FIXED** (see below). Remaining review findings are governance/docs drift — not yet addressed. The `captureException` additions are sound.

## Next session starts with

Triage the remaining (non-critical) review findings below — event-name governance and the stale `library-docs.md` PostHog section. Or move on to building Phase 2 (Profile page) and wire `profile_completed` as it lands.

## Open questions

All review findings are now resolved except the minor one:

1. **[FIXED] Sign-out correlation.** Moved `posthog.reset()` out of `app/dashboard/page.tsx` and into `AuthProvider.signOut()` *after* the `/api/auth/logout` fetch. The distinct ID / session ID headers are now read while the user's identity is still intact, so client and server `sign_out` events correlate. Verified with tsc + eslint.
2. **[FIXED] Event-name governance.** `context/code-standards.md` §PostHog Events now has two registered tables: "Core business events" (the 4 unbuilt ones) and "Operational events" (the auth/CTA + `sign_out` events the wizard/this session instrumented). The env var table was corrected to `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` + `instrumentation-client.ts`.
3. **[FIXED] library-docs.md PostHog section.** Rewritten to match the actual setup: `instrumentation-client.ts` init, `/ingest` reverse proxy, `getPostHogClient()` singleton (no per-request shutdown), `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN`, and the header-based client→server correlation pattern.
4. **[Minor — open]** Logout route capture is fire-and-forget (no flush await); low risk given `flushAt: 1`. Left as-is.
