import { NextResponse, type NextRequest } from "next/server";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  authCookieOptions,
  isAccessTokenExpired,
} from "@/lib/supabase/cookies";
import { createAnonSupabase } from "@/lib/supabase/server";

export async function proxy(request: NextRequest) {
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  if (!refreshToken || (accessToken && !isAccessTokenExpired(accessToken))) {
    return NextResponse.next();
  }

  try {
    const supabase = createAnonSupabase();
    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (error || !data.session) {
      const response = NextResponse.next();
      response.cookies.delete(ACCESS_COOKIE);
      response.cookies.delete(REFRESH_COOKIE);
      return response;
    }

    const session = data.session;
    const secure = request.nextUrl.protocol === "https:";
    const headers = new Headers(request.headers);
    const cookiePairs = request.cookies
      .getAll()
      .filter(
        (cookie) =>
          cookie.name !== ACCESS_COOKIE && cookie.name !== REFRESH_COOKIE,
      )
      .map((cookie) => `${cookie.name}=${cookie.value}`);
    cookiePairs.push(
      `${ACCESS_COOKIE}=${session.access_token}`,
      `${REFRESH_COOKIE}=${session.refresh_token}`,
    );
    headers.set("cookie", cookiePairs.join("; "));

    const response = NextResponse.next({ request: { headers } });
    response.cookies.set(
      ACCESS_COOKIE,
      session.access_token,
      authCookieOptions(session.expires_in ?? 3600, secure),
    );
    response.cookies.set(
      REFRESH_COOKIE,
      session.refresh_token,
      authCookieOptions(60 * 60 * 24 * 30, secure),
    );
    return response;
  } catch {
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp)$).*)",
  ],
};
