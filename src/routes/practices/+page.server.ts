import { db } from "#lib/db/index.ts";
import { practiceData, practiceLogs, routines } from "#lib/db/schema.ts";
import { getPracticeStats } from "#lib/db/helpers/practices.ts";
import { parseAnalyticsRange, resolveTimeZone } from "#lib/utils/practice-analytics.ts";
import { and, count, desc, eq, sql } from "drizzle-orm";
import { formatDuration, getRelativeTime } from "#lib/utils/formatting.ts";
import { redirect } from "@sveltejs/kit";

const PAGE_SIZE = 20;

export async function load({
  url,
  locals,
  cookies,
}: {
  url: URL;
  locals: App.Locals;
  cookies: import("@sveltejs/kit").Cookies;
}) {
  if (!locals.user) {
    throw redirect(302, "/login?redirectTo=/practices");
  }

  const userId = locals.user.id;
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
  const offset = (page - 1) * PAGE_SIZE;
  const range = parseAnalyticsRange(url.searchParams.get("range"));
  const routineFilterId = url.searchParams.get("routine")?.trim() || null;
  const timeZone = resolveTimeZone(cookies.get("strtchy_tz"));

  const listConditions = [eq(practiceLogs.userId, userId)];
  if (routineFilterId) {
    listConditions.push(eq(practiceLogs.routineId, routineFilterId));
  }
  const whereClause = and(...listConditions);

  const [[countResult], practices, analytics, filteredRoutineRow] = await Promise.all([
    db.select({ total: count() }).from(practiceLogs).where(whereClause),
    db
      .select({
        id: practiceLogs.id,
        routineId: practiceLogs.routineId,
        startedAt: practiceLogs.startedAt,
        completedAt: practiceLogs.completedAt,
        duration: practiceLogs.duration,
        routineName: routines.name,
        setsCount:
          sql<number>`count(case when ${practiceData.status} = 'completed' then 1 end)`.as(
            "sets_count",
          ),
      })
      .from(practiceLogs)
      .innerJoin(routines, eq(practiceLogs.routineId, routines.id))
      .leftJoin(practiceData, eq(practiceLogs.id, practiceData.practiceLogId))
      .where(whereClause)
      .groupBy(practiceLogs.id)
      .orderBy(desc(practiceLogs.startedAt))
      .limit(PAGE_SIZE)
      .offset(offset),
    getPracticeStats({ userId, range, timeZone }),
    routineFilterId
      ? db.query.routines.findFirst({
          where: eq(routines.id, routineFilterId),
          columns: { id: true, name: true },
        })
      : Promise.resolve(null),
  ]);

  const total = countResult?.total ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return {
    user: locals.user,
    range,
    routineFilter: filteredRoutineRow
      ? { id: filteredRoutineRow.id, name: filteredRoutineRow.name }
      : null,
    analytics,
    practices: practices.map((p) => ({
      ...p,
      setsCount: Number(p.setsCount ?? 0),
      startedAtFormatted: getRelativeTime(p.startedAt),
      durationFormatted: p.duration != null ? formatDuration(p.duration) : null,
      isCompleted: p.completedAt != null,
    })),
    pagination: {
      page,
      totalPages,
      total,
      hasPrev: page > 1,
      hasNext: page < totalPages,
    },
  };
}
