import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, setAuthCookies } from "@insforge/sdk/ssr";
import { getPostHogClient } from "@/lib/posthog-server";

// OAuth completes here rather than on a client page so the code exchange runs
// server-side: the SSR browser client can read cookies but cannot write the
// httpOnly insforge_refresh_token cookie. Without that cookie, proxy.ts's
// updateSession has no refresh token, returns no access token, and bounces every
// protected route back to /login. Exchanging here lets setAuthCookies persist
// both cookies via Set-Cookie.
const VERIFIER_COOKIE = "insforge_oauth_verifier";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const code = request.nextUrl.searchParams.get("insforge_code");
    // signInWithOAuth generated this client-side; LoginButtons stashed it in a
    // cookie so the server can complete the PKCE exchange.
    const codeVerifier = request.cookies.get(VERIFIER_COOKIE)?.value;

    if (!code || !codeVerifier) {
      return failure(request);
    }

    // createServerClient (not lib/insforge-server's createInsforgeServer) because
    // we set the session cookies on this response rather than via next/headers.
    const client = createServerClient();
    const { data, error } = await client.auth.exchangeOAuthCode(
      code,
      codeVerifier,
    );

    if (error || !data?.accessToken) {
      console.error("[auth/callback]", error ?? "exchange returned no token");
      getPostHogClient().captureException(
        error ?? new Error("exchange returned no token"),
      );
      return failure(request, error?.message ?? "exchange_returned_no_token");
    }

    const distinctId = extractUserIdFromToken(data.accessToken);
    const posthog = getPostHogClient();
    posthog.identify({ distinctId });
    posthog.capture({
      distinctId,
      event: "sign_in_completed",
      properties: { source: "oauth" },
    });

    const response = NextResponse.redirect(new URL("/dashboard", request.url));
    setAuthCookies(response.cookies, {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
    response.cookies.delete(VERIFIER_COOKIE);
    return response;
  } catch (error) {
    console.error("[auth/callback]", error);
    getPostHogClient().captureException(error);
    return failure(request, "unexpected_error");
  }
}

function failure(request: NextRequest, reason?: string): NextResponse {
  const posthog = getPostHogClient();
  posthog.capture({
    distinctId: "anonymous",
    event: "sign_in_error",
    properties: { reason: reason ?? "unknown", source: "oauth" },
  });
  const response = NextResponse.redirect(new URL("/login?error=oauth", request.url));
  response.cookies.delete(VERIFIER_COOKIE);
  return response;
}

function extractUserIdFromToken(token: string): string {
  try {
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1], "base64url").toString(),
    ) as { sub?: string };
    return payload.sub ?? "anonymous";
  } catch {
    return "anonymous";
  }
}