import Image from "next/image";

import jobsList from "@/public/images/jobs-lists.png";

type FeatureItem = {
  title: string;
  description: string;
  iconWrap: string;
  iconColor: string;
};

const items: FeatureItem[] = [
  {
    title: "Find jobs that actually fit",
    description:
      "Every role is scored 0–100 against your real skills and experience, so the strongest matches rise to the top automatically.",
    iconWrap: "bg-accent-light",
    iconColor: "text-accent",
  },
  {
    title: "Know the company before you apply",
    description:
      "JobPilot researches each company's public pages and builds a dossier — tech stack, culture, and why the role exists.",
    iconWrap: "bg-info-light",
    iconColor: "text-info-dark",
  },
  {
    title: "Keep track of every application",
    description:
      "Salary, source, match score, and date found — every job you discover stays organized in one searchable list.",
    iconWrap: "bg-success-light",
    iconColor: "text-success-dark",
  },
];

export function Features() {
  return (
    <section className="mx-auto w-full max-w-[1440px] px-6 py-20">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-text-primary md:text-4xl">
            Manage your job search with ease
          </h2>
          <p className="mt-4 max-w-xl text-base text-text-secondary">
            Stop juggling tabs and spreadsheets. JobPilot brings discovery,
            matching, and research into a single calm workflow.
          </p>

          <ul className="mt-10 flex flex-col gap-8">
            {items.map((item) => (
              <li key={item.title} className="flex gap-4">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${item.iconWrap}`}
                >
                  <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className={`h-5 w-5 ${item.iconColor}`}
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
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-text-secondary">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="order-first lg:order-last">
          <Image
            src={jobsList}
            alt="JobPilot matched jobs list"
            className="w-full rounded-2xl border border-border shadow-lg"
          />
        </div>
      </div>
    </section>
  );
}
