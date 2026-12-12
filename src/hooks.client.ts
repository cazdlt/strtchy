import * as Sentry from "@sentry/sveltekit";
import { env } from "$env/dynamic/public";

const dsn = env.PUBLIC_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    environment:
      env.PUBLIC_SENTRY_ENVIRONMENT ||
      (import.meta.env.PROD ? "production" : "development"),
    tracesSampleRate: Number(env.PUBLIC_SENTRY_TRACES_SAMPLE_RATE || "0.1"),
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 1.0,
    integrations: [Sentry.replayIntegration()],
  });
}

export const handleError = Sentry.handleErrorWithSentry(({ error, status }) => {
  if (status !== 404) {
    console.error("[client] Unhandled error:", error);
  }
  return {
    message: status === 404 ? "Page not found" : "An unexpected error occurred",
  };
});
