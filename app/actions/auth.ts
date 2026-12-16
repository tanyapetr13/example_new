"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/errors";
import { friendlyAuthError } from "@/lib/errors";
import {
  clearAuthCookies,
  createAnonSupabase,
  setAuthCookies,
} from "@/lib/supabase/server";
import { validateEmailPassword } from "@/lib/validation";

export async function signInAction(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const fieldErrors = validateEmailPassword({ email, password });
  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  try {
    const supabase = createAnonSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.session) {
      return { error: friendlyAuthError(error) };
    }

    await setAuthCookies(data.session);
  } catch (error) {
    return { error: friendlyAuthError(error) };
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function signOutAction(_formData?: FormData): Promise<void> {
  try {
    await clearAuthCookies();
  } catch {
    // Куки могли уже истечь — всё равно уводим на экран входа.
  }
  revalidatePath("/", "layout");
  redirect("/login?bye=1");
}
