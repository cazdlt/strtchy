import { building } from "$app/environment";

export type LogLevel = "info" | "warn" | "error";

export type ProductEventName =
  | "practice_started"
  | "practice_completed"
  | "guest_claimed"
  | "signup"
  | "routine_created";

const SERVICE = "strtchy";
const ENV = process.env.NODE_ENV || "development";

function serializeError(error: unknown): Record<string, unknown> {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }
  return { value: String(error) };
}

function emit(
  level: LogLevel,
  msg: string,
  meta?: Record<string, unknown>,
): void {
  if (building) return;

  const entry: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    level,
    service: SERVICE,
    env: ENV,
    msg,
    ...meta,
  };

  const line = JSON.stringify(entry);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  info(msg: string, meta?: Record<string, unknown>): void {
    emit("info", msg, meta);
  },

  warn(msg: string, meta?: Record<string, unknown>): void {
    emit("warn", msg, meta);
  },

  error(msg: string, error?: unknown, meta?: Record<string, unknown>): void {
    emit("error", msg, {
      ...meta,
      ...(error !== undefined ? { error: serializeError(error) } : {}),
    });
  },
};

/**
 * Emit a structured product event to stdout for server-side observability.
 */
export function logEvent(
  event: ProductEventName,
  meta?: Record<string, unknown>,
): void {
  emit("info", `event:${event}`, {
    type: "product_event",
    event,
    ...meta,
  });
}
