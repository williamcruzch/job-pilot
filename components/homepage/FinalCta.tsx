"use client";

import Link from "next/link";
import posthog from "posthog-js";

export function FinalCta() {
  return (
    <section className="mx-auto w-full max-w-[1440px] px-6 pb-24">
      <div className="overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-accent-light via-accent-muted to-info-lightest px-6 py-16 text-center">
        <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-text-primary md:text-4xl">
          Your next job search can feel a lot less overwhelming
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-text-secondary">
          Set up your profile once and let JobPilot handle the discovery,
          matching, and research from there.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/login"
            onClick={() => posthog.capture("final_cta_clicked", { label: "get_started" })}
            className="inline-flex w-full items-center justify-center rounded-md bg-overlay px-5 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-overlay-dark sm:w-auto"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            onClick={() => posthog.capture("final_cta_clicked", { label: "find_your_first_match" })}
            className="inline-flex w-full items-center justify-center rounded-md border border-border bg-surface px-5 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary sm:w-auto"
          >
            Find Your First Match
          </Link>
        </div>
      </div>
    </section>
  );
}
