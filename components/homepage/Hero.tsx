"use client";

import Image from "next/image";
import Link from "next/link";
import posthog from "posthog-js";

import dashboardDemo from "@/public/images/dashboard-demo.png";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-accent-light via-info-lightest to-background">
      <div className="mx-auto w-full max-w-[1440px] px-6 pt-20 pb-12 md:pt-28">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-text-primary md:text-6xl">
            Job hunting is hard.
            <br />
            Your tools shouldn&apos;t be.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-text-secondary md:text-lg">
            JobPilot finds roles that actually fit, researches every company for
            you, and preps each application — so you spend your time
            interviewing, not searching.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/login"
              onClick={() => posthog.capture("hero_cta_clicked", { label: "get_started" })}
              className="inline-flex w-full items-center justify-center rounded-md bg-overlay px-5 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-overlay-dark sm:w-auto"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              onClick={() => posthog.capture("hero_cta_clicked", { label: "find_your_first_match" })}
              className="inline-flex w-full items-center justify-center rounded-md border border-border bg-surface px-5 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary sm:w-auto"
            >
              Find Your First Match
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-16 max-w-5xl">
          <Image
            src={dashboardDemo}
            alt="JobPilot dashboard preview"
            priority
            className="w-full rounded-xl border border-border shadow-lg"
          />
        </div>
      </div>
    </section>
  );
}
