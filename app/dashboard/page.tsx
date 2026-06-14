"use client";

import { useRouter } from "next/navigation";

import posthog from "posthog-js";

import { useAuth } from "@/components/auth/AuthProvider";

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading, signOut } = useAuth();

  const handleSignOut = async (): Promise<void> => {
    posthog.capture("sign_out");
    await signOut();
    router.replace("/login");
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-6">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 text-center shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
          Dashboard
        </h1>
        <p className="mt-2 text-sm text-text-secondary">
          {loading
            ? "Loading your session…"
            : user
              ? `Signed in as ${user.email}`
              : "No active session."}
        </p>

        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="mt-6 inline-flex w-full items-center justify-center rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-dark"
        >
          Sign out
        </button>
      </div>
    </main>
  );
}