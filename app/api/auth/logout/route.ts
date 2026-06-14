import { NextResponse, type NextRequest } from "next/server";
import { clearAuthCookies } from "@insforge/sdk/ssr";
import { getPostHogClient } from "@/lib/posthog-server";

// insforge.auth.signOut() revokes the session on the InsForge backend and clears
// the browser client's in-memory state, but it cannot clear the cookies — the
// SSR browser client never writes cookies, and the refresh cookie is httpOnly.
// Without clearing them, proxy.ts reads the still-valid access cookie and bounces
// the signed-out user straight back into the app. This route expires both cookies
// via Set-Cookie so sign-out actually ends the session.
export async function POST(request: NextRequest): Promise<NextResponse> {
  // Distinct ID + session ID are forwarded by AuthProvider so this server event
  // correlates with the client-side sign_out captured in the dashboard.
  const distinctId =
    request.headers.get("x-posthog-distinct-id") ?? "anonymous";
  const sessionId = request.headers.get("x-posthog-session-id") ?? undefined;
  const posthog = getPostHogClient();

  try {
    const response = NextResponse.json({ success: true });
    clearAuthCookies(response.cookies);

    posthog.capture({
      distinctId,
      event: "sign_out",
      properties: { source: "api", $session_id: sessionId },
    });

    return response;
  } catch (error) {
    console.error("[auth/logout]", error);
    posthog.captureException(error, distinctId);
    return NextResponse.json(
      { success: false, error: "Failed to sign out" },
      { status: 500 },
    );
  }
}
