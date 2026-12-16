import { NextResponse } from "next/server";
import { suggestDelayOption } from "@/lib/llm/suggest-delay";
import { getDelayLabel } from "@/lib/llm/contract";

/**
 * Серверная LLM-функция продукта: по тексту гостя подбирает вариант
 * переноса заезда. Маршрут открыт наружу — гость приходит из приложения
 * без сессии, а в модель уходит только обезличенный текст задержки.
 *
 * Ответ всегда в формате JSON: `option`, `reason`, `source`. При сбое
 * модели возвращается запасной вариант, а не ошибка сервера: перенос
 * заезда не должен ломаться из-за подсказки.
 */
export async function POST(request: Request) {
  let text = "";
  try {
    const body = (await request.json()) as { text?: unknown };
    text = typeof body.text === "string" ? body.text : "";
  } catch {
    return NextResponse.json(
      {
        ok: false,
        option: "unknown",
        reason: "Не удалось прочитать запрос.",
        source: "fallback",
      },
      { status: 400 },
    );
  }

  const result = await suggestDelayOption({ text });

  return NextResponse.json({
    ok: true,
    option: result.option,
    optionLabel: getDelayLabel(result.option),
    reason: result.reason,
    source: result.source,
  });
}