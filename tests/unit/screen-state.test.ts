import { expect, test } from "vitest";
import {
  firstParam,
  parseScreenState,
  parseTransferState,
} from "@/lib/screen-state";

test("parseScreenState знает четыре состояния и откатывается к успеху", () => {
  expect(parseScreenState("loading")).toBe("loading");
  expect(parseScreenState("empty")).toBe("empty");
  expect(parseScreenState("error")).toBe("error");
  expect(parseScreenState("success")).toBe("success");
  expect(parseScreenState("что-то")).toBe("success");
  expect(parseScreenState(undefined)).toBe("success");
});

test("parseTransferState по умолчанию возвращает форму", () => {
  expect(parseTransferState(undefined)).toBe("idle");
  expect(parseTransferState("error")).toBe("error");
  expect(parseTransferState("success")).toBe("success");
  expect(parseTransferState("loading")).toBe("idle");
});

test("firstParam берёт первое значение из массива", () => {
  expect(firstParam(["under4", "over4"])).toBe("under4");
  expect(firstParam("over4")).toBe("over4");
  expect(firstParam(undefined)).toBeUndefined();
});
