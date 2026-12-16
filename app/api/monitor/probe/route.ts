import { NextResponse } from "next/server";
import { isMonitorProbeAllowed } from "@/lib/monitoring";

/**
 * Намеренная ошибка в коде продукта: нужна, чтобы поймать событие
 * мониторинга на живом деплое. Запрос принимается только с ключом
 * `MONITOR_PROBE_KEY` из настроек проекта.
 */
export async function GET(request: Request) {
  const key = new URL(request.url).searchParams.get("key");

  if (!isMonitorProbeAllowed(key)) {
    return NextResponse.json(
      { ok: false, message: "Нужен ключ проверки мониторинга." },
      { status: 401 },
    );
  }

  throw new Error("Проверка мониторинга: намеренная ошибка в коде продукка");
}
