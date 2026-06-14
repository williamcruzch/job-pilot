"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import posthog from "posthog-js";

import { insforge } from "@/lib/insforge-client";

type AuthUser = Awaited<
  ReturnType<typeof insforge.auth.getCurrentUser>
>["data"]["user"];

type AuthContextValue = {
  user: AuthUser;
  loading: boolean;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refresh = useCallback(async (): Promise<void> => {
    try {
      const { data } = await insforge.auth.getCurrentUser();
      setUser(data.user);
      if (data.user) {
        posthog.identify(data.user.id, { email: data.user.email ?? undefined });
      }
    } catch (error) {
      // A silent session-load failure would otherwise leave the user stuck
      // anonymous with no signal — surface it in PostHog Error Tracking.
      posthog.captureException(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Load the session from the auth backend once on mount — a legitimate
    // external-system sync. setState runs only after the async read resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  const signOut = useCallback(async (): Promise<void> => {
    // signOut revokes the backend session; the logout route clears the cookies
    // (including the httpOnly refresh cookie) so proxy.ts no longer sees a
    // session and stops bouncing the user back into protected routes.
    await insforge.auth.signOut();
    // Forward the PostHog distinct ID + session ID so the server-side sign_out
    // event (logout route) correlates with this user. Read these BEFORE
    // posthog.reset() — reset assigns a fresh anonymous ID, so resetting first
    // would forward an anonymous ID and break the correlation.
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: {
        "X-POSTHOG-DISTINCT-ID": posthog.get_distinct_id(),
        "X-POSTHOG-SESSION-ID": posthog.get_session_id(),
      },
    });
    posthog.reset();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, signOut, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
