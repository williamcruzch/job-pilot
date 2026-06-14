"use client";

import { useState } from "react";

import posthog from "posthog-js";

import { insforge } from "@/lib/insforge-client";

type Provider = "google" | "github";

// The PKCE verifier is generated client-side by signInWithOAuth. The OAuth code
// is exchanged server-side (in /api/auth/callback) so the httpOnly refresh
// cookie can be set, so the verifier has to survive the round-trip to the
// provider in a cookie the server route can read. SameSite=Lax keeps it on the
// top-level GET redirect back from InsForge. Short-lived and single-use.
const VERIFIER_COOKIE = "insforge_oauth_verifier";

function stashVerifier(verifier: string): void {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${VERIFIER_COOKIE}=${verifier}; Path=/; Max-Age=600; SameSite=Lax${secure}`;
}

// Brand marks below use each provider's official logo colors, which are brand
// assets — intentionally exempt from the design-token color rule.
function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.26 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.25 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 24 12.5C24 5.87 18.63.5 12 .5Z" />
    </svg>
  );
}

// initialError is seeded server-side from ?error=oauth when the callback route
// redirects back after a failed exchange.
type Props = {
  initialError?: string | null;
};

export function LoginButtons({ initialError = null }: Props) {
  const [pending, setPending] = useState<Provider | null>(null);
  const [error, setError] = useState<string | null>(initialError);

  const handleOAuth = async (provider: Provider): Promise<void> => {
    setPending(provider);
    setError(null);

    posthog.capture("sign_in_initiated", { provider });

    // skipBrowserRedirect so we can capture the PKCE verifier and persist it for
    // the server-side exchange before sending the browser to the provider.
    const { data, error: oauthError } = await insforge.auth.signInWithOAuth(
      provider,
      {
        redirectTo: `${window.location.origin}/api/auth/callback`,
        skipBrowserRedirect: true,
        ...(provider === "google"
          ? { additionalParams: { prompt: "select_account" } }
          : {}),
      },
    );

    if (oauthError || !data?.url || !data.codeVerifier) {
      posthog.capture("sign_in_failed", {
        provider,
        error: oauthError?.message ?? "missing_url_or_verifier",
      });
      setError("Could not start sign in. Please try again.");
      setPending(null);
      return;
    }

    stashVerifier(data.codeVerifier);
    window.location.href = data.url;
  };

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => void handleOAuth("google")}
        disabled={pending !== null}
        className="inline-flex w-full items-center justify-center gap-3 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-60"
      >
        <GoogleIcon />
        {pending === "google" ? "Redirecting…" : "Continue with Google"}
      </button>

      <button
        type="button"
        onClick={() => void handleOAuth("github")}
        disabled={pending !== null}
        className="inline-flex w-full items-center justify-center gap-3 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-60"
      >
        <GitHubIcon />
        {pending === "github" ? "Redirecting…" : "Continue with GitHub"}
      </button>

      {error ? (
        <p className="text-center text-sm text-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
