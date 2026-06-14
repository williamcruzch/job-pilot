import Image from "next/image";

import agentLog from "@/public/images/agnet-log.png";

type Benefit = {
  title: string;
  description: string;
  iconWrap: string;
  iconColor: string;
};

const benefits: Benefit[] = [
  {
    title: "Understand every match instantly",
    description:
      "See exactly which of your skills line up and which are missing, with a clear reason behind every score.",
    iconWrap: "bg-accent-light",
    iconColor: "text-accent",
  },
  {
    title: "AI-powered company research",
    description:
      "An agent browses each company's public pages and turns them into interview-ready talking points.",
    iconWrap: "bg-info-light",
    iconColor: "text-info-dark",
  },
  {
    title: "Focus on the right roles",
    description:
      "Strong matches are highlighted while everything else stays one click away — you decide where to spend your energy.",
    iconWrap: "bg-success-light",
    iconColor: "text-success-dark",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-surface-secondary">
      <div className="mx-auto w-full max-w-[1440px] px-6 py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <Image
              src={agentLog}
              alt="JobPilot agent activity log"
              className="w-full rounded-2xl border border-border shadow-lg"
            />
          </div>

          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-text-primary md:text-4xl">
              Apply with more confidence, every time
            </h2>
            <p className="mt-4 max-w-xl text-base text-text-secondary">
              The agent does the repetitive work — discovery, scoring, and
              research — and shows you exactly what it found.
            </p>

            <ul className="mt-10 flex flex-col gap-8">
              {benefits.map((benefit) => (
                <li key={benefit.title} className="flex gap-4">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${benefit.iconWrap}`}
                  >
                    <svg
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className={`h-5 w-5 ${benefit.iconColor}`}
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.704 5.296a1 1 0 010 1.414l-7.5 7.5a1 1 0 01-1.414 0l-3.5-3.5a1 1 0 011.414-1.414l2.793 2.793 6.793-6.793a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-text-primary">
                      {benefit.title}
                    </h3>
                    <p className="mt-1 text-sm text-text-secondary">
                      {benefit.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
