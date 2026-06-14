import Image from "next/image";
import Link from "next/link";

import { LoginButtons } from "@/components/auth/LoginButtons";
import logo from "@/public/logo.png";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const initialError =
    error === "oauth"
      ? "We couldn't complete your sign in. Please try again."
      : null;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-6">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Link href="/">
            <Image src={logo} alt="JobPilot" className="h-9 w-auto" priority />
          </Link>
          <h1 className="mt-6 text-2xl font-semibold tracking-tight text-text-primary">
            Welcome to JobPilot
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            Sign in to find roles that fit and research every company in seconds.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <LoginButtons initialError={initialError} />
        </div>

        <p className="mt-6 text-center text-xs text-text-muted">
          By continuing you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </main>
  );
}
