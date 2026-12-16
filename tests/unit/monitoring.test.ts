import { expect, test } from "vitest";
import {
  buildServerErrorEvent,
  isMonitorProbeAllowed,
} from "@/lib/monitoring";

test("событие об ошибке собирается в стабильный формат", () => {
  const event = buildServerErrorEvent({
    error: new Error("Проверка мониторинга"),
    path: "/api/monitor/probe",
    method: "GET",
    routeType: "route",
    routerKind: "App Router",
  });

  expect(event.source).toBe("sunflower.server-error");
  expect(event.message).toBe("Проверка мониторинга");
  expect(event.path).toBe("/api/monitor/probe");
  expect(event.method).toBe("GET");
  expect(event.routeType).toBe("route");
  expect(event.routerKind).toBe("App Router");
  expect(Date.parse(event.at)).not.toBeNaN();
});

test("digest ошибки React попадает в событие", () => {
  const event = buildServerErrorEvent({
    error: Object.assign(new Error("Серверный сбой"), { digest: "abc123" }),
  });

  expect(event.digest).toBe("abc123");
});

test("ключ проверки мониторинга сверяется с настройкой проекта", () => {
  const previous = process.env.MONITOR_PROBE_KEY;
  process.env.MONITOR_PROBE_KEY = "probe-key";

  expect(isMonitorProbeAllowed("probe-key")).toBe(true);
  expect(isMonitorProbeAllowed("wrong-key")).toBe(false);
  expect(isMonitorProbeAllowed(null)).toBe(false);

  delete process.env.MONITOR_PROBE_KEY;
  expect(isMonitorProbeAllowed("probe-key")).toBe(false);

  if (previous === undefined) {
    delete process.env.MONITOR_PROBE_KEY;
  } else {
    process.env.MONITOR_PROBE_KEY = previous;
  }
});
