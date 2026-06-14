# UI Registry

Living document. Updated after every component is built. Read this before building any new component — match existing patterns exactly before inventing new ones.

---

## How to Use

Before building any component:

1. Check if a similar component already exists here
2. If yes — match its exact classes
3. If no — build it following ui-rules.md and ui-tokens.md, then add it here

After building any component — update this file with the component name, file path, and exact classes used.

---

## Components

### Auth

**Login page** — `app/(auth)/login/page.tsx`

- Server component; centered card layout: `flex min-h-screen flex-col items-center justify-center bg-background px-6`, inner `w-full max-w-md`
- Logo: `next/image` static import of `@/public/logo.png`, `h-9 w-auto`, wrapped in `Link href="/"`
- Heading: `text-2xl font-semibold tracking-tight text-text-primary`; subhead `text-sm text-text-secondary`
- Card wrapper around buttons: `rounded-2xl border border-border bg-surface p-6 shadow-sm`
- Fine print: `text-center text-xs text-text-muted`

**LoginButtons** — `components/auth/LoginButtons.tsx` (client)

- Two OAuth buttons (Google, GitHub), each: `inline-flex w-full items-center justify-center gap-3 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-60` (secondary-button token style)
- Inline brand-mark SVGs (`h-5 w-5`): Google official 4-color, GitHub `currentColor` — brand colors exempt from token rule
- Pending state swaps label to "Redirecting…"; error shown as `text-sm text-error` with `role="alert"`

_(OAuth now completes on the server route `app/api/auth/callback/route.ts` — no client callback page. There is no UI to imprint for the exchange; failure redirects to `/login?error=oauth`, surfaced by `LoginButtons` via the `initialError` prop.)_

**AuthProvider** — `components/auth/AuthProvider.tsx` (client, no UI)

- Context exposing `{ user, loading, signOut, refresh }`; wraps the app in root layout. `useAuth()` hook for consumers.

### Dashboard

**Dashboard page (placeholder)** — `app/dashboard/page.tsx` (client)

- Reuses the centered-card auth layout: page `flex min-h-screen flex-col items-center justify-center bg-background px-6`, card `w-full max-w-md rounded-2xl border border-border bg-surface p-6 text-center shadow-sm` (same wrapper + card as the Login page — any auth/account surface should match it)
- Heading: `text-2xl font-semibold tracking-tight text-text-primary`; body `mt-2 text-sm text-text-secondary`
- Sign-out button — the project's first **in-app primary (accent) button**: `mt-6 inline-flex w-full items-center justify-center rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-dark`
- This is the canonical in-app primary button — distinct from the homepage marketing CTA (`bg-overlay`, dark). Future in-app primary actions match this, not the marketing CTA. Placeholder content until the real Dashboard UI (feature 14).

### Layout

**Navbar** — `components/layout/Navbar.tsx`

- Container: `mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between px-6`, on `header` with `border-b border-border bg-surface`
- Logo: `next/image` static import of `@/public/logo.png`, `h-8 w-auto`, wrapped in `Link href="/"`
- Nav links (Dashboard / Find Jobs / Profile): `text-sm font-medium text-text-dark transition-colors hover:text-accent`, hidden below `md`
- CTA "Start for free": dark button → `/login`

**Footer** — `components/layout/Footer.tsx`

- `border-t border-border bg-surface`; inner `mx-auto flex w-full max-w-[1440px] ... px-6 py-8`
- Logo `h-7 w-auto` + copyright `text-xs text-text-muted`
- Links (Privacy Policy / Terms of Service): `text-sm text-text-secondary hover:text-accent`

### Shared patterns (homepage)

**Dark CTA button** (primary marketing CTA)
`inline-flex items-center justify-center rounded-md bg-overlay px-5 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-overlay-dark`
(Navbar uses `px-4 py-2`.)

**Secondary CTA button**
`inline-flex items-center justify-center rounded-md border border-border bg-surface px-5 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary`

**Feature item with icon** (used in Features + HowItWorks)

- Row: `flex gap-4`
- Icon wrap: `flex h-10 w-10 shrink-0 items-center justify-center rounded-lg <bg-accent-light | bg-info-light | bg-success-light>`
- Icon: inline SVG check, `h-5 w-5 <text-accent | text-info-dark | text-success-dark>`
- Title: `text-base font-semibold text-text-primary`; description: `mt-1 text-sm text-text-secondary`

**Section heading** (marketing): `text-3xl font-semibold tracking-tight text-text-primary md:text-4xl`
**Section container**: `mx-auto w-full max-w-[1440px] px-6 py-20`
**Showcase image card**: `w-full rounded-2xl border border-border shadow-lg`

### Homepage sections

**Hero** — `components/homepage/Hero.tsx`

- Wrapper gradient: `bg-gradient-to-b from-accent-light via-info-lightest to-background`
- Headline: `text-4xl font-bold leading-tight tracking-tight text-text-primary md:text-6xl`
- Subhead: `text-base text-text-secondary md:text-lg`; dual CTA buttons; dashboard-demo image in `max-w-5xl` showcase card (`rounded-xl`)

**Features** — `components/homepage/Features.tsx`

- "Manage your job search with ease"; `grid lg:grid-cols-2`, text left / `jobs-lists.png` right; 3 feature items

**HowItWorks** — `components/homepage/HowItWorks.tsx`

- "Apply with more confidence, every time" on `bg-surface-secondary`; `agnet-log.png` left / text right; 3 feature items

**Testimonial** — `components/homepage/Testimonial.tsx`

- Centered; accent eyebrow `text-sm font-medium text-accent`; quote `text-2xl font-medium md:text-3xl text-text-primary`; `user-icon.png` avatar `h-12 w-12 rounded-full`

**FinalCta** — `components/homepage/FinalCta.tsx`

- Card: `rounded-2xl border border-border bg-gradient-to-br from-accent-light via-accent-muted to-info-lightest px-6 py-16 text-center`; heading + dual CTA buttons
