import { redirect } from "@sveltejs/kit";
import * as Sentry from "@sentry/sveltekit";
import { sequence, type Handle, type HandleServerError } from "@sveltejs/kit/hooks";

import {
  PUBLIC_SENTRY_DSN,
  PUBLIC_SENTRY_ENVIRONMENT,
  PUBLIC_SENTRY_TRACES_SAMPLE_RATE
} from "$app/env/public";

import { auth } from "#lib/auth.ts";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  getLocaleFromPathname,
  isNonLocalizedPath,
  localizePath,
  stripLocalePrefix,
  type Locale,
} from "#lib/i18n/config.ts";
import { checkRateLimit } from "#lib/server/rate-limit.ts";
import { claimGuestPractices, getGuestId } from "#lib/server/guest.ts";
import { isAdmin } from "#lib/server/admin.ts";
import { logger } from "#lib/server/logger.ts";
import { svelteKitHandler } from "better-auth/svelte-kit";
import { building } from "$app/env";

const sentryDsn = PUBLIC_SENTRY_DSN || process.env.SENTRY_DSN;

if (!building && sentryDsn) {
  Sentry.init({
    dsn: sentryDsn,
    environment: PUBLIC_SENTRY_ENVIRONMENT || process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV || "development",
    tracesSampleRate: Number(PUBLIC_SENTRY_TRACES_SAMPLE_RATE || process.env.SENTRY_TRACES_SAMPLE_RATE || "0.1")
  });
}

const AUTH_RATE_LIMIT = 15;
const API_RATE_LIMIT = 60;
const RATE_WINDOW_MS = 60_000;

const PROTECTED_ROUTE_PATTERNS = [
  /^\/routine\/create(\/.*)?$/,
  /^\/routine\/[^/]+\/edit(\/.*)?$/,
  /^\/movement\/create(\/.*)?$/,
  /^\/movement\/[^/]+\/edit(\/.*)?$/,
  /^\/practices(\/.*)?$/,
  /^\/profile(\/.*)?$/,
  /^\/admin(\/.*)?$/,
];

const NOISY_ASSET_PREFIXES = [
  "/_app/",
  "/assets/",
  "/audio/",
  "/uploads/",
  "/favicon",
  "/icon-",
  "/apple-touch-icon",
  "/maskable-",
  "/sw.js",
  "/workbox-",
  "/manifest.webmanifest",
  "/registerSW.js",
];

function isNoisyAsset(pathname: string): boolean {
  return NOISY_ASSET_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function getClientIp(event: Parameters<Handle>[0]["event"]): string {
  try {
    return event.getClientAddress();
  } catch {
    return event.request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  }
}

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTE_PATTERNS.some((pattern) => pattern.test(pathname));
}

const requestObservabilityHandle: Handle = async ({ event, resolve }) => {
  const requestId = event.request.headers.get("cf-ray") || event.request.headers.get("x-request-id") || crypto.randomUUID().slice(0, 8);

  event.locals.requestId = requestId;
  Sentry.setTag("requestId", requestId);

  const start = performance.now();
  const response = await resolve(event);
  const durationMs = Math.round(performance.now() - start);
  const { pathname } = event.url;

  if (!isNoisyAsset(pathname) || response.status >= 400) {
    const authMode = event.locals.user
      ? "user"
      : getGuestId(event.cookies)
        ? "guest"
        : "anon";

    const meta = {
      requestId,
      method: event.request.method,
      path: pathname,
      routeId: event.route.id,
      status: response.status,
      durationMs,
      auth: authMode,
    };

    if (response.status >= 500) {
      logger.error("http_request", undefined, meta);
    } else if (response.status >= 400) {
      logger.warn("http_request", meta);
    } else {
      logger.info("http_request", meta);
    }
  }

  try {
    response.headers.set("x-request-id", requestId);
  } catch {
    // Immutable response headers (e.g. certain redirects/static responses)
  }

  return response;
};

const appHandle: Handle = async ({ event, resolve }) => {
  const { pathname } = event.url;
  const canonicalPath = stripLocalePrefix(pathname);
  const urlLocale = getLocaleFromPathname(pathname);
  const method = event.request.method;
  const ip = getClientIp(event);

  if (
    method === "GET" &&
    !urlLocale &&
    !isNoisyAsset(pathname) &&
    !isNonLocalizedPath(canonicalPath) &&
    event.cookies.get(LOCALE_COOKIE) === "es"
  ) {
    redirect(302, localizePath(pathname + event.url.search, "es"));
  }

  const locale: Locale = urlLocale ?? DEFAULT_LOCALE;
  event.locals.locale = locale;

  const isAuthSubmission =
    method === "POST" &&
    (canonicalPath === "/login" ||
      canonicalPath === "/register" ||
      canonicalPath === "/forgot-password" ||
      canonicalPath === "/reset-password" ||
      canonicalPath.startsWith("/api/auth/"));

  if (isAuthSubmission) {
    const result = checkRateLimit(
      `auth:${ip}:${pathname}`,
      AUTH_RATE_LIMIT,
      RATE_WINDOW_MS,
    );
    if (!result.allowed) {
      logger.warn("rate_limit_exceeded", {
        requestId: event.locals.requestId,
        scope: "auth",
        path: pathname,
      });
      return new Response(
        JSON.stringify({ error: "Too many requests. Please try again later." }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": String(result.retryAfterSeconds),
          },
        },
      );
    }
  } else if (pathname.startsWith("/api/")) {
    const result = checkRateLimit(`api:${ip}`, API_RATE_LIMIT, RATE_WINDOW_MS);
    if (!result.allowed) {
      logger.warn("rate_limit_exceeded", {
        requestId: event.locals.requestId,
        scope: "api",
        path: pathname,
      });
      return new Response(
        JSON.stringify({ error: "Too many requests. Please try again later." }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": String(result.retryAfterSeconds),
          },
        },
      );
    }
  }

  // Fetch current session from Better Auth
  const sessionResult = await auth.api.getSession({
    headers: event.request.headers,
  });

  // Make session and user available on server
  if (sessionResult) {
    event.locals.session = sessionResult.session;
    event.locals.user = sessionResult.user;
    Sentry.setUser({ id: sessionResult.user.id });

    // Automatically claim any guest practices once authenticated (covers email/password + OAuth)
    if (getGuestId(event.cookies)) {
      try {
        await claimGuestPractices(event.cookies, sessionResult.user.id);
      } catch (err) {
        logger.error("guest_claim_hook_error", err, {
          requestId: event.locals.requestId,
          userId: sessionResult.user.id,
        });
      }
    }
  } else {
    event.locals.session = null;
    event.locals.user = null;
    Sentry.setUser(null);
  }

  if (!event.locals.user && isProtectedRoute(canonicalPath)) {
    const redirectTo = encodeURIComponent(pathname + event.url.search);
    redirect(302, localizePath(`/login?redirectTo=${redirectTo}`, locale));
  }

  if (
    (canonicalPath === "/admin" || canonicalPath.startsWith("/admin/")) &&
    event.locals.user &&
    !isAdmin(event.locals.user)
  ) {
    return new Response(JSON.stringify({ error: "Forbidden" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  const resolveWithLang: Parameters<Handle>[0]["resolve"] = (ev, opts) =>
    resolve(ev, {
    ...opts,
    transformPageChunk: ({ html, done }) => {
        const transformed = opts?.transformPageChunk
          ? opts.transformPageChunk({ html, done })
          : html;
        return typeof transformed === "string"
          ? transformed.replace("%lang%", locale)
          : transformed;
      },
  });

  return svelteKitHandler({ event, resolve: resolveWithLang, auth, building });
};

export const handle = sequence(
  Sentry.sentryHandle(),
  requestObservabilityHandle,
  appHandle,
);

const baseHandleError: HandleServerError = ({ kind, error, event }) => {
  const requestId = event.locals.requestId;
  const status =
    kind === "unknown"
      ? 500
      : typeof (error as { status?: unknown })?.status === "number"
        ? (error as { status: number }).status
        : 500;
  const message =
    typeof (error as { message?: unknown })?.message === "string"
      ? (error as { message: string }).message
      : "Unknown error";

  if (status >= 500) {
    logger.error("unhandled_server_error", error, {
      requestId,
      method: event.request.method,
      path: event.url.pathname,
      status,
    });
  } else if (status !== 404) {
    logger.warn("server_error_response", {
      requestId,
      method: event.request.method,
      path: event.url.pathname,
      status,
      message,
    });
  }

  return {
    message: status === 404 ? "Not found" : "An unexpected error occurred",
    requestId,
  };
};

export const handleError = Sentry.handleErrorWithSentry(baseHandleError);
