import Image from "next/image";

import userIcon from "@/public/images/user-icon.png";

export function Testimonial() {
  return (
    <section className="mx-auto w-full max-w-[1440px] px-6 py-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-medium text-accent">Loved by job seekers</p>
        <blockquote className="mt-6 text-2xl font-medium leading-relaxed text-text-primary md:text-3xl">
          &ldquo;I used to spend my evenings copy-pasting resumes. Now I open my
          dashboard to see interviews waiting. It feels like cheating — I had 3
          offers on the table simultaneously.&rdquo;
        </blockquote>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Image
            src={userIcon}
            alt="Alex Rivera"
            className="h-12 w-12 rounded-full border border-border object-cover"
          />
          <div className="text-left">
            <p className="text-sm font-semibold text-text-primary">
              Alex Rivera
            </p>
            <p className="text-xs text-text-muted">Senior Frontend Engineer</p>
          </div>
        </div>
      </div>
    </section>
  );
}
