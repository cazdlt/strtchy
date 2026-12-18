import { json } from "@sveltejs/kit";
import { validateBearerToken, requireAuth } from "#lib/api/auth.ts";
import { formatApiError } from "#lib/api/errors.ts";
import { getPracticeStats, ForbiddenError } from "#lib/db/helpers/practices.ts";
import { parseAnalyticsRange, resolveTimeZone } from "#lib/utils/practice-analytics.ts";
import type { RequestEvent } from "./$types";

async function getAuthUser(event: RequestEvent) {
  if (event.locals.user) {
    return event.locals.user;
  }
  const { user } = await validateBearerToken(event);
  return user;
}

/**
 * GET /api/practices/stats - Get aggregated practice analytics (authenticated).
 * Accepts `?range=7d|30d|90d|all` (default `30d`) and `?tz=<IANA>`.
 */
export async function GET(event: RequestEvent) {
  try {
    const user = await getAuthUser(event);
    requireAuth(user);

    const range = parseAnalyticsRange(event.url.searchParams.get("range"));
    const timeZone = resolveTimeZone(
      event.url.searchParams.get("tz") ?? event.cookies.get("strtchy_tz"),
    );
    const stats = await getPracticeStats({
      userId: user.id,
      range,
      timeZone,
    });

    return json({ success: true, stats });
  } catch (err) {
    if (err instanceof Error && err.message === "Unauthorized") {
      return json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof ForbiddenError) {
      return json({ success: false, error: err.message }, { status: 403 });
    }
    return json(formatApiError(err), { status: 500 });
  }
}
