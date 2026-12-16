import type { Instrumentation } from "next";
import {
  buildServerErrorEvent,
  reportServerError,
} from "@/lib/monitoring";

/**
 * Мониторинг: все серверные ошибки попадают в логи одним форматом.
 * На Vercel это Runtime Logs, а в панели — Observability → Errors.
 */
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  reportServerError(
    buildServerErrorEvent({
      error,
      path: request.path,
      method: request.method,
      routeType: context.routeType,
      routerKind: context.routerKind,
    }),
  );
};
