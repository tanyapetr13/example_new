/**
 * Мониторинг продукта: единый формат события об ошибке на сервере.
 *
 * События уходят в stdout — на Vercel их видно в Runtime Logs, а в
 * `onRequestError` — в разделе Observability → Errors. Формат строки
 * фиксирован, чтобы по логам можно было искать по полям.
 */

export interface MonitorEvent {
  /** Стабильный ключ для поиска: `sunflower.server-error`. */
  source: string;
  message: string;
  at: string;
  path?: string;
  method?: string;
  routeType?: string;
  routerKind?: string;
  digest?: string;
}

/** Собирает событие об ошибке в формате, пригодном для JSON-логов. */
export function buildServerErrorEvent(input: {
  error: unknown;
  path?: string;
  method?: string;
  routeType?: string;
  routerKind?: string;
}): MonitorEvent {
  const { error } = input;
  const digest =
    typeof error === "object" && error !== null && "digest" in error
      ? String((error as { digest?: unknown }).digest)
      : undefined;

  return {
    source: "sunflower.server-error",
    message: error instanceof Error ? error.message : String(error),
    at: new Date().toISOString(),
    path: input.path,
    method: input.method,
    routeType: input.routeType,
    routerKind: input.routerKind,
    digest,
  };
}

/** Печатает событие одной строкой JSON — так его читают логи Vercel. */
export function reportServerError(event: MonitorEvent): void {
  console.error(JSON.stringify(event));
}

/**
 * Намеренная ошибка для проверки мониторинга. Включается только если в
 * настройках проекта задан `MONITOR_PROBE_KEY` и запрос пришёл с этим ключом.
 */
export function isMonitorProbeAllowed(requestKey: string | null): boolean {
  const expected = process.env.MONITOR_PROBE_KEY;
  if (!expected) return false;
  return requestKey === expected;
}
