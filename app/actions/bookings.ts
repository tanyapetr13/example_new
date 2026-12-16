"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/errors";
import { friendlyServerError } from "@/lib/errors";
import {
  getAuthContext,
  createUserSupabase,
  type AuthContext,
} from "@/lib/supabase/server";
import {
  validateBookingInput,
  validateTransferInput,
} from "@/lib/validation";

async function adminGuard(): Promise<
  | { context: AuthContext; error?: never }
  | { context?: never; error: string }
> {
  try {
    const context = await getAuthContext();
    if (!context) {
      return {
        error: "Сессия истекла. Войдите снова, чтобы продолжить.",
      };
    }
    if (context.profile.role !== "admin") {
      return {
        error: "Это действие доступно только администратору отеля.",
      };
    }
    return { context };
  } catch (error) {
    return { error: friendlyServerError("admin-guard", error) };
  }
}

export async function createBookingAction(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const validation = validateBookingInput({
    guest_id: String(formData.get("guest_id") ?? ""),
    hotel_id: String(formData.get("hotel_id") ?? ""),
    check_in_at: String(formData.get("check_in_at") ?? ""),
    check_out_at: String(formData.get("check_out_at") ?? ""),
    status: String(formData.get("status") ?? ""),
    readiness: String(formData.get("readiness") ?? ""),
  });

  if (Object.keys(validation.fieldErrors).length > 0 || !validation.payload) {
    return { fieldErrors: validation.fieldErrors };
  }

  const guard = await adminGuard();
  if (!guard.context) return { error: guard.error };

  try {
    const supabase = createUserSupabase(guard.context);
    const { error } = await supabase
      .from("bookings")
      .insert(validation.payload);

    if (error) {
      return { error: friendlyServerError("create-booking", error) };
    }
  } catch (error) {
    return { error: friendlyServerError("create-booking", error) };
  }

  revalidatePath("/");
  revalidatePath("/help");
  revalidatePath("/transfer");
  redirect("/bookings");
}

export async function updateBookingAction(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const bookingId = String(formData.get("id") ?? "").trim();
  const validation = validateBookingInput({
    guest_id: String(formData.get("guest_id") ?? ""),
    hotel_id: String(formData.get("hotel_id") ?? ""),
    check_in_at: String(formData.get("check_in_at") ?? ""),
    check_out_at: String(formData.get("check_out_at") ?? ""),
    status: String(formData.get("status") ?? ""),
    readiness: String(formData.get("readiness") ?? ""),
  });

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      bookingId,
    )
  ) {
    return {
      error: "Бронь не найдена. Вернитесь к списку броней и попробуйте снова.",
    };
  }

  if (Object.keys(validation.fieldErrors).length > 0 || !validation.payload) {
    return { fieldErrors: validation.fieldErrors };
  }

  const guard = await adminGuard();
  if (!guard.context) return { error: guard.error };

  try {
    const supabase = createUserSupabase(guard.context);
    const { data, error } = await supabase
      .from("bookings")
      .update(validation.payload)
      .eq("id", bookingId)
      .select("id")
      .maybeSingle();

    if (error) {
      return { error: friendlyServerError("update-booking", error) };
    }
    if (!data) {
      return {
        error:
          "Бронь не найдена или у вас нет прав на её изменение. Обновите список и попробуйте снова.",
      };
    }
  } catch (error) {
    return { error: friendlyServerError("update-booking", error) };
  }

  revalidatePath("/");
  revalidatePath("/help");
  revalidatePath("/transfer");
  redirect("/bookings");
}

export async function deleteBookingAction(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const bookingId = String(formData.get("id") ?? "").trim();
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      bookingId,
    )
  ) {
    return {
      error: "Бронь не найдена. Обновите страницу и попробуйте снова.",
    };
  }

  const guard = await adminGuard();
  if (!guard.context) return { error: guard.error };

  try {
    const supabase = createUserSupabase(guard.context);
    const { data, error } = await supabase
      .from("bookings")
      .delete()
      .eq("id", bookingId)
      .select("id")
      .maybeSingle();

    if (error) {
      return { error: friendlyServerError("delete-booking", error) };
    }
    if (!data) {
      return {
        error:
          "Бронь не найдена или у вас нет прав на её удаление. Обновите страницу и попробуйте снова.",
      };
    }
  } catch (error) {
    return { error: friendlyServerError("delete-booking", error) };
  }

  revalidatePath("/");
  revalidatePath("/help");
  revalidatePath("/transfer");
  redirect("/bookings");
}

export async function requestTransferAction(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const validation = validateTransferInput({
    bookingId: String(formData.get("booking_id") ?? ""),
    delay: String(formData.get("delay") ?? ""),
  });

  if (Object.keys(validation.fieldErrors).length > 0 || !validation.delay) {
    return { fieldErrors: validation.fieldErrors };
  }

  try {
    const context = await getAuthContext();
    if (!context) {
      return {
        error: "Сессия истекла. Войдите снова, чтобы перенести заезд.",
      };
    }

    const supabase = createUserSupabase(context);
    const { data, error } = await supabase
      .from("bookings")
      .update({ delay_option: validation.delay })
      .eq("id", String(formData.get("booking_id") ?? "").trim())
      .select("id")
      .maybeSingle();

    if (error) {
      return { error: friendlyServerError("request-transfer", error) };
    }
    if (!data) {
      return {
        error:
          "Бронь не найдена или уже недоступна. Вернитесь на главный экран и попробуйте снова.",
      };
    }
  } catch (error) {
    return { error: friendlyServerError("request-transfer", error) };
  }

  revalidatePath("/");
  revalidatePath("/help");
  revalidatePath("/transfer");
  redirect("/transfer?state=success");
}
