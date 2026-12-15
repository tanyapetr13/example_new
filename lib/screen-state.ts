export const SCREEN_STATES = ["success", "loading", "empty", "error"] as const;
export type ScreenState = (typeof SCREEN_STATES)[number];

export function parseScreenState(
  value: string | string[] | undefined,
  fallback: ScreenState = "success",
): ScreenState {
  const raw = Array.isArray(value) ? value[0] : value;
  return SCREEN_STATES.find((state) => state === raw) ?? fallback;
}

export const TRANSFER_STATES = ["idle", "error", "success"] as const;
export type TransferState = (typeof TRANSFER_STATES)[number];

export function parseTransferState(
  value: string | string[] | undefined,
): TransferState {
  const raw = Array.isArray(value) ? value[0] : value;
  return TRANSFER_STATES.find((state) => state === raw) ?? "idle";
}

export function firstParam(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
