import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getSupabaseConfig } from "@/lib/supabase/config";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  authCookieOptions,
} from "@/lib/supabase/cookies";
import type { Profile } from "@/lib/types";

export interface AuthContext {
  accessToken: string;
  userId: string;
  profile: Profile;
}

export function createAnonSupabase(): SupabaseClient {
  const { url, publishableKey } = getSupabaseConfig();
  return createClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export function createTokenSupabase(accessToken: string): SupabaseClient {
  const { url, publishableKey } = getSupabaseConfig();
  return createClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}

export async function setAuthCookies(session: Session): Promise<void> {
  const cookieStore = await cookies();
  const requestHeaders = await headers();
  const secure =
    requestHeaders.get("x-forwarded-proto") === "https" ||
    requestHeaders.get("origin")?.startsWith("https://") === true;
  cookieStore.set(
    ACCESS_COOKIE,
    session.access_token,
    authCookieOptions(session.expires_in ?? 3600, secure),
  );
  cookieStore.set(
    REFRESH_COOKIE,
    session.refresh_token,
    authCookieOptions(60 * 60 * 24 * 30, secure),
  );
}

export async function clearAuthCookies(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
}

export const getAuthContext = cache(async (): Promise<AuthContext | null> => {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE)?.value;
  if (!accessToken) return null;

  const supabase = createTokenSupabase(accessToken);
  const { data: userData, error: userError } = await supabase.auth.getUser(
    accessToken,
  );

  if (userError || !userData.user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, role, created_at")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (profileError) throw profileError;
  if (!profile) return null;

  return {
    accessToken,
    userId: userData.user.id,
    profile: profile as Profile,
  };
});

export async function requireAuthContext(): Promise<AuthContext> {
  const context = await getAuthContext();
  if (!context) redirect("/login");
  return context;
}

export async function requireAdminContext(): Promise<AuthContext> {
  const context = await requireAuthContext();
  if (context.profile.role !== "admin") redirect("/");
  return context;
}

export function createUserSupabase(context: AuthContext): SupabaseClient {
  return createTokenSupabase(context.accessToken);
}
