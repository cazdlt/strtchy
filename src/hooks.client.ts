import * as Sentry from "@sentry/sveltekit";

import {
  PUBLIC_SENTRY_DSN,
  PUBLIC_SENTRY_ENVIRONMENT,
  PUBLIC_SENTRY_TRACES_SAMPLE_RATE
} from "$app/env/public";

const dsn = PUBLIC_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    environment: PUBLIC_SENTRY_ENVIRONMENT || (import.meta.env.PROD ? "production" : "development"),
    tracesSampleRate: Number(PUBLIC_SENTRY_TRACES_SAMPLE_RATE || "0.1"),
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 1.0,
    integrations: [Sentry.replayIntegration()],
  });
}

export const handleError = Sentry.handleErrorWithSentry((input) => {
  const { error } = input;
  const raw = input as { kind?: string; status?: number };
  const status =
    raw.kind === "unknown"
      ? 500
      : typeof (error as { status?: unknown })?.status === "number"
        ? (error as { status: number }).status
        : typeof raw.status === "number"
          ? raw.status
          : 500;
  if (status !== 404) {
    console.error("[client] Unhandled error:", error);
  }
  return {
    message: status === 404 ? "Page not found" : "An unexpected error occurred",
  };
});
