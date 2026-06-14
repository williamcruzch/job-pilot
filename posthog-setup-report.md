# PostHog post-wizard report

The wizard has completed a deep integration of PostHog analytics into JobPilot. PostHog is now initialized via `instrumentation-client.ts` (the correct Next.js 15.3+ approach) with a reverse proxy configured in `next.config.ts`. A server-side PostHog client lives in `lib/posthog-server.ts` for API route tracking. Users are identified on session load in `AuthProvider` using their InsForge user ID, and server-side identity is set after the OAuth callback succeeds. Eight events are now captured across client and server code.

| Event | Description | File |
|---|---|---|
| `sign_in_initiated` | User clicked Google or GitHub to start OAuth | `components/auth/LoginButtons.tsx` |
| `sign_in_failed` | OAuth initiation failed on the client side | `components/auth/LoginButtons.tsx` |
| `sign_in_completed` | Server-side OAuth code exchange succeeded | `app/api/auth/callback/route.ts` |
| `sign_in_error` | Server-side OAuth code exchange failed | `app/api/auth/callback/route.ts` |
| `sign_out` | User clicked the sign-out button | `app/dashboard/page.tsx` |
| `hero_cta_clicked` | User clicked a CTA in the homepage hero | `components/homepage/Hero.tsx` |
| `final_cta_clicked` | User clicked a CTA in the final section | `components/homepage/FinalCta.tsx` |
| `navbar_cta_clicked` | User clicked "Start for free" in the navbar | `components/layout/Navbar.tsx` |

## Supplemental integration (2026-06-14)

A follow-up pass added correlated server-side sign-out tracking and exception capture at the auth boundaries. No new instrumentable user-facing features had been built since the last pass (the app is still at Phase 1 — Homepage + Auth), so this round focused on closing gaps in the existing flows rather than adding net-new product analytics.

| Event | Description | File |
|---|---|---|
| `sign_out` (server) | Server-side confirmation that session cookies were cleared on sign-out. The client forwards its PostHog distinct ID + session ID via `X-POSTHOG-DISTINCT-ID` / `X-POSTHOG-SESSION-ID` headers so this correlates with the client-side `sign_out`. Reliable churn signal even if the client event is dropped. | `app/api/auth/logout/route.ts` |
| `$exception` (server) | OAuth code-exchange failures now surface in Error Tracking via `captureException`, alongside the existing `sign_in_error` event. | `app/api/auth/callback/route.ts` |
| `$exception` (server) | Failures clearing session cookies during logout are captured via `captureException`. | `app/api/auth/logout/route.ts` |
| `$exception` (client) | Failures loading the current session on app mount are captured via `captureException`, so a silent `getCurrentUser` failure is no longer invisible. | `components/auth/AuthProvider.tsx` |

### Not yet instrumented — pending features

The project overview specifies four headline business events that **cannot be instrumented yet** because the features that host them are not built (Phases 2–5 in `context/progress-tracker.md`). Add these when the corresponding feature lands:

| Planned event | Properties | Lands with |
|---|---|---|
| `job_search_started` | `{ userId, jobTitle, location }` | Find Jobs page / `app/api/agent/find` |
| `job_found` | `{ userId, source, matchScore }` | Adzuna discovery / job matching |
| `profile_completed` | `{ userId }` | Profile save logic |
| `company_researched` | `{ userId, jobId, company }` | Company Research agent / `app/api/agent/research` |

### Dashboard

No new PostHog dashboard or insights were created in this pass — the PostHog MCP server is not connected in this session. The existing wizard dashboard and insights (linked below) still cover the instrumented auth and CTA events. Once the headline business events above are instrumented, build a product funnel (search → found → researched → applied) and a profile-completion funnel.

## Next steps

We've built some insights and a dashboard for you to keep an eye on user behavior, based on the events we just instrumented:

- [Analytics basics (wizard) — Dashboard](https://us.posthog.com/project/469334/dashboard/1711909)
- [Sign-in funnel](https://us.posthog.com/project/469334/insights/mR0NDeif) — Conversion from `sign_in_initiated` → `sign_in_completed`
- [Sign-ins by provider](https://us.posthog.com/project/469334/insights/a4WdrNO8) — Google vs GitHub breakdown
- [Sign-in failures](https://us.posthog.com/project/469334/insights/04qCkh8j) — Client and server failure signals
- [Sign-outs over time](https://us.posthog.com/project/469334/insights/klne8ujk) — Daily unique sign-outs (churn signal)
- [CTA click performance](https://us.posthog.com/project/469334/insights/DyugJeZ9) — Hero, final section, and navbar CTAs compared

### Agent skill

We've left an agent skill folder in your project. You can use this context for further agent development when using Claude Code. This will help ensure the model provides the most up-to-date approaches for integrating PostHog.
