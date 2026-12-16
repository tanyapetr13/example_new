export interface ActionState {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
}

export const INITIAL_ACTION_STATE: ActionState = {};

interface ErrorLike {
  code?: string;
  message?: string;
}

export class SupabaseConfigError extends Error {
  constructor() {
    super("Supabase is not configured");
    this.name = "SupabaseConfigError";
  }
}

export function friendlyServerError(scope: string, error: unknown): string {
  const errorLike = (error ?? {}) as ErrorLike;
  const code = errorLike.code ?? "";
  const message = errorLike.message ?? "";

  if (
    error instanceof SupabaseConfigError ||
    message.includes("SUPABASE_URL") ||
    message.includes("SUPABASE_PUBLISHABLE_KEY")
  ) {
    console.error(`[${scope}] Supabase config is missing`);
    return "Приложение не подключено к базе данных. Проверьте настройки окружения и перезапустите сервер.";
  }

  console.error(`[${scope}]`, message || "unknown error");

  if (code === "42501" || message.includes("permission denied")) {
    return "Недостаточно прав для этого действия. Войдите под подходящей ролью или обратитесь к администратору отеля.";
  }

  if (code === "23514" || message.includes("check constraint")) {
    return "Данные не прошли проверку. Исправьте выделенные поля и попробуйте снова.";
  }

  if (code === "23503" || message.includes("foreign key")) {
    return "Связанная запись не найдена. Обновите страницу и попробуйте снова.";
  }

  if (code === "23505" || message.includes("duplicate key")) {
    return "Такая запись уже существует. Измените данные и попробуйте снова.";
  }

  if (
    code === "23502" ||
    message.includes("null value in column") ||
    message.includes("invalid input syntax")
  ) {
    return "Заполните обязательные поля корректными значениями и попробуйте снова.";
  }

  if (
    code.startsWith("PGRST") ||
    message.includes("fetch failed") ||
    message.includes("Failed to fetch") ||
    message.includes("ECONNREFUSED") ||
    message.includes("ENOTFOUND") ||
    message.includes("timeout")
  ) {
    return "Сервер базы данных временно недоступен. Проверьте соединение и попробуйте ещё раз.";
  }

  return "Не удалось выполнить действие. Попробуйте ещё раз через минуту.";
}

export function friendlyAuthError(error: unknown): string {
  const errorLike = (error ?? {}) as ErrorLike;
  const message = errorLike.message ?? "";

  if (error instanceof SupabaseConfigError) {
    console.error("[auth] Supabase config is missing");
    return "Приложение не подключено к базе данных. Проверьте настройки окружения и перезапустите сервер.";
  }

  if (message.includes("Invalid login credentials")) {
    return "Неверный email или пароль. Проверьте данные и попробуйте снова.";
  }

  if (message.includes("Email not confirmed")) {
    return "Email не подтверждён. Подтвердите адрес в письме или обратитесь к администратору отеля.";
  }

  if (
    message.includes("fetch failed") ||
    message.includes("Failed to fetch") ||
    message.includes("timeout") ||
    message.includes("ECONNREFUSED")
  ) {
    return "Сервер авторизации временно недоступен. Проверьте соединение и попробуйте ещё раз.";
  }

  console.error("[auth]", message || "unknown error");
  return "Не удалось войти. Попробуйте ещё раз через минуту.";
}
