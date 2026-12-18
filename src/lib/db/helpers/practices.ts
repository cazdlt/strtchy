import { db } from "#lib/db/index.ts";
import {
  practiceLogs,
  practiceData,
  routines,
  routineMovements,
  movements,
} from "#lib/db/schema.ts";
import { eq, desc, asc, and, gte, lte, isNotNull, inArray, sql, count } from "drizzle-orm";
import { nanoid } from "nanoid";
import { calculateRoutineDuration, formatDuration } from "#lib/utils/formatting.ts";
import {
  buildConsistencyGrid,
  buildVolumeSeries,
  computePeriodDelta,
  computeStreaks,
  parseAnalyticsRange,
  rangeToDays,
  resolveTimeZone,
  shiftDayKey,
  toLocalDayKey,
  type AnalyticsRange,
  type PracticeAnalytics,
} from "#lib/utils/practice-analytics.ts";
import { getTargetTypeMap } from "#lib/validation/helpers/parsers.ts";
import type {
  PracticeCreateInput,
  PracticeUpdateInput,
  PracticeDataEntryInput,
} from "#lib/validation/schemas/practice.ts";
import { ForbiddenError } from "./routines";

export { ForbiddenError };

function requireValidUserId(userId: string | undefined): string {
  if (!userId) {
    throw new ForbiddenError("Forbidden: valid userId is required");
  }
  return userId;
}

export interface ListPracticesOptions {
  userId?: string;
  limit?: number;
  offset?: number;
  routineId?: string;
  completedOnly?: boolean;
  fromDate?: Date;
  toDate?: Date;
}

export async function listPractices(options: ListPracticesOptions = {}) {
  const validUserId = requireValidUserId(options.userId);
  const limit = Math.min(Math.max(options.limit ?? 20, 1), 100);
  const offset = Math.max(options.offset ?? 0, 0);

  const conditions = [eq(practiceLogs.userId, validUserId)];
  if (options.routineId) {
    conditions.push(eq(practiceLogs.routineId, options.routineId));
  }
  if (options.completedOnly) {
    conditions.push(isNotNull(practiceLogs.completedAt));
  }
  if (options.fromDate) {
    conditions.push(gte(practiceLogs.startedAt, options.fromDate));
  }
  if (options.toDate) {
    conditions.push(lte(practiceLogs.startedAt, options.toDate));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [countResult] = await db
    .select({ total: count() })
    .from(practiceLogs)
    .where(whereClause);

  const rows = await db
    .select({
      id: practiceLogs.id,
      routineId: practiceLogs.routineId,
      routineName: routines.name,
      userId: practiceLogs.userId,
      startedAt: practiceLogs.startedAt,
      completedAt: practiceLogs.completedAt,
      duration: practiceLogs.duration,
      notes: practiceLogs.notes,
      setsCount: sql<number>`count(${practiceData.id})`.as("sets_count"),
    })
    .from(practiceLogs)
    .leftJoin(routines, eq(practiceLogs.routineId, routines.id))
    .leftJoin(practiceData, eq(practiceLogs.id, practiceData.practiceLogId))
    .where(whereClause)
    .groupBy(practiceLogs.id)
    .orderBy(desc(practiceLogs.startedAt))
    .limit(limit)
    .offset(offset);

  return {
    practices: rows.map((r) => ({
      ...r,
      durationFormatted: r.duration != null ? formatDuration(r.duration) : null,
      isCompleted: r.completedAt != null,
    })),
    pagination: {
      total: countResult?.total ?? 0,
      limit,
      offset,
    },
  };
}

export async function getPracticeById(practiceId: string, userId?: string) {
  const validUserId = requireValidUserId(userId);

  const practice = await db.query.practiceLogs.findFirst({
    where: eq(practiceLogs.id, practiceId),
    with: {
      routine: true,
    },
  });

  if (!practice) {
    return null;
  }

  if (practice.userId !== validUserId) {
    throw new ForbiddenError("Forbidden: you do not own this practice");
  }

  const sets = await db.query.practiceData.findMany({
    where: eq(practiceData.practiceLogId, practiceId),
    orderBy: [
      asc(practiceData.order),
      asc(practiceData.setNumber),
      asc(practiceData.side),
    ],
  });

  return {
    ...practice,
    durationFormatted:
      practice.duration != null ? formatDuration(practice.duration) : null,
    isCompleted: practice.completedAt != null,
    practiceData: sets,
  };
}

export async function createPractice(
  input: PracticeCreateInput,
  userId?: string,
) {
  const validUserId = requireValidUserId(userId);

  const routine = await db.query.routines.findFirst({
    where: eq(routines.id, input.routineId),
    with: {
      movements: {
        with: { movement: true },
        orderBy: asc(routineMovements.order),
      },
    },
  });

  if (!routine) {
    throw new Error("Routine not found");
  }

  if (routine.isCustom && routine.userId !== validUserId) {
    throw new ForbiddenError("Forbidden: you do not have access to this routine");
  }

  const estimatedDuration = calculateRoutineDuration(
    routine.movements.map((rm) => ({
      target: rm.target,
      sets: rm.sets,
      isBilateral: rm.isBilateral,
      switchSidesDuration: rm.switchSidesDuration,
      timePerRep: rm.movement.timePerRep,
    })),
    routine.restBetweenMovements,
    routine.restBetweenSets,
  );

  // Determine timestamps and duration
  const completedAt =
    input.completedAt === null ? null : (input.completedAt ?? new Date());

  let duration = input.duration ?? null;
  if (duration === null && completedAt) {
    if (input.startedAt) {
      duration = Math.max(
        0,
        Math.floor((completedAt.getTime() - input.startedAt.getTime()) / 1000),
      );
    } else {
      duration = estimatedDuration;
    }
  }

  const startedAt =
    input.startedAt ??
    (completedAt && duration != null
      ? new Date(completedAt.getTime() - duration * 1000)
      : new Date());

  const practiceLogId = nanoid();

  await db.insert(practiceLogs).values({
    id: practiceLogId,
    routineId: routine.id,
    userId: validUserId,
    startedAt,
    completedAt,
    duration,
    notes: input.notes ?? null,
  });

  const dataCompletedAt = completedAt ?? new Date();

  if (input.practiceData && input.practiceData.length > 0) {
    await insertPracticeDataEntries(
      practiceLogId,
      input.practiceData,
      dataCompletedAt,
      input.rating ?? null,
    );
  } else if (input.autoPopulateFromRoutine && completedAt !== null) {
    // Auto-populate sets from the routine's configured movements
    const rowsToInsert: Array<typeof practiceData.$inferInsert> = [];

    for (let i = 0; i < routine.movements.length; i++) {
      const rm = routine.movements[i];
      const sides: Array<"left" | "right" | null> = rm.isBilateral
        ? ["left", "right"]
        : [null];

      for (let setNum = 1; setNum <= rm.sets; setNum++) {
        for (const side of sides) {
          rowsToInsert.push({
            id: nanoid(),
            practiceLogId,
            movementId: rm.movementId,
            movementName: rm.movement.name,
            movementType: rm.movement.type,
            targetType: rm.target.type,
            targetValue: rm.target.value,
            order: rm.order ?? i,
            setNumber: setNum,
            side,
            value: rm.target.value,
            weight: rm.weight ?? null,
            weightUnit: rm.weightUnit ?? rm.movement.weightUnit ?? null,
            customMeasurement: rm.target.customTag ?? null,
            rating: input.rating ?? null,
            status: "completed",
            completedAt: dataCompletedAt,
          });
        }
      }
    }

    if (rowsToInsert.length > 0) {
      await db.insert(practiceData).values(rowsToInsert);
    }
  }

  return practiceLogId;
}

async function insertPracticeDataEntries(
  practiceLogId: string,
  entries: PracticeDataEntryInput[],
  defaultCompletedAt: Date,
  defaultRating: number | null = null,
) {
  const targetTypeMap = getTargetTypeMap();
  const rowsToInsert: Array<typeof practiceData.$inferInsert> = [];

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    let movementName = entry.movementName;
    let movementType = entry.movementType;
    let defaultWeightUnit: "lbs" | "kg" | "bodyweight" | null = null;
    let defaultTargetVal = entry.value;

    if (!movementName || !movementType) {
      const movementRecord = await db.query.movements.findFirst({
        where: eq(movements.id, entry.movementId),
      });
      if (!movementRecord) {
        throw new Error(`Movement "${entry.movementId}" not found`);
      }
      movementName = movementName ?? movementRecord.name;
      movementType = movementType ?? movementRecord.type;
      defaultWeightUnit = movementRecord.weightUnit ?? null;
      defaultTargetVal =
        movementRecord.metadata?.defaultTarget?.value ?? entry.value;
    }

    const targetType = entry.targetType ?? targetTypeMap[movementType];
    const targetValue = entry.targetValue ?? Math.max(1, defaultTargetVal);

    rowsToInsert.push({
      id: nanoid(),
      practiceLogId,
      movementId: entry.movementId,
      movementName,
      movementType,
      targetType,
      targetValue,
      order: entry.order ?? i,
      setNumber: entry.setNumber ?? 1,
      side: entry.side ?? null,
      value: entry.value,
      weight: entry.weight ?? null,
      weightUnit: entry.weightUnit ?? defaultWeightUnit,
      customMeasurement: entry.customMeasurement ?? null,
      rating: entry.rating ?? defaultRating,
      status: entry.status ?? "completed",
      completedAt: defaultCompletedAt,
    });
  }

  if (rowsToInsert.length > 0) {
    await db.insert(practiceData).values(rowsToInsert);
  }
}

export async function updatePractice(
  practiceId: string,
  input: PracticeUpdateInput,
  userId?: string,
) {
  const validUserId = requireValidUserId(userId);

  const existing = await db.query.practiceLogs.findFirst({
    where: eq(practiceLogs.id, practiceId),
  });

  if (!existing) {
    throw new Error("Practice not found");
  }

  if (existing.userId !== validUserId) {
    throw new ForbiddenError("Forbidden: you do not own this practice");
  }

  const completedAt =
    input.completedAt !== undefined ? input.completedAt : existing.completedAt;
  const startedAt = input.startedAt ?? existing.startedAt;
  const duration =
    input.duration !== undefined ? input.duration : existing.duration;
  const notes = input.notes !== undefined ? input.notes : existing.notes;

  await db
    .update(practiceLogs)
    .set({
      startedAt,
      completedAt,
      duration,
      notes,
    })
    .where(and(eq(practiceLogs.id, practiceId), eq(practiceLogs.userId, validUserId)));

  if (input.practiceData !== undefined) {
    await db
      .delete(practiceData)
      .where(eq(practiceData.practiceLogId, practiceId));

    if (input.practiceData.length > 0) {
      await insertPracticeDataEntries(
        practiceId,
        input.practiceData,
        completedAt ?? new Date(),
      );
    }
  }

  return practiceId;
}

export async function deletePractice(practiceId: string, userId?: string) {
  const validUserId = requireValidUserId(userId);

  const existing = await db.query.practiceLogs.findFirst({
    where: eq(practiceLogs.id, practiceId),
  });

  if (!existing) {
    throw new Error("Practice not found");
  }

  if (existing.userId !== validUserId) {
    throw new ForbiddenError("Forbidden: you do not own this practice");
  }

  await db
    .delete(practiceLogs)
    .where(and(eq(practiceLogs.id, practiceId), eq(practiceLogs.userId, validUserId)));
}

/**
 * Computes full practice analytics (streaks, 12-week consistency grid, volume series,
 * period deltas, and top routines/movements) in the user's IANA time zone.
 */
export async function getPracticeStats(options: {
  userId?: string;
  range?: AnalyticsRange | string | null;
  timeZone?: string | null;
}): Promise<PracticeAnalytics> {
  const validUserId = requireValidUserId(options.userId);
  const range = parseAnalyticsRange(options.range);
  const timeZone = resolveTimeZone(options.timeZone);
  const now = new Date();
  const todayKey = toLocalDayKey(now, timeZone);

  const allCompleted = await db
    .select({
      id: practiceLogs.id,
      routineId: practiceLogs.routineId,
      routineName: routines.name,
      startedAt: practiceLogs.startedAt,
      completedAt: practiceLogs.completedAt,
      duration: practiceLogs.duration,
    })
    .from(practiceLogs)
    .leftJoin(routines, eq(practiceLogs.routineId, routines.id))
    .where(
      and(
        isNotNull(practiceLogs.completedAt),
        eq(practiceLogs.userId, validUserId),
      ),
    )
    .orderBy(desc(practiceLogs.startedAt));

  const totalDurationSeconds = allCompleted.reduce(
    (sum, p) => sum + (p.duration ?? 0),
    0,
  );
  const lastPractice = allCompleted[0] ?? null;
  const firstPractice = allCompleted[allCompleted.length - 1] ?? null;
  const daysSinceLastPractice = lastPractice
    ? Math.max(
        0,
        Math.floor((now.getTime() - lastPractice.startedAt.getTime()) / 86400000),
      )
    : null;

  // Group all completed sessions by local calendar day for streaks & 12-week grid
  const sessionsByDay = new Map<
    string,
    { sessions: number; durationSeconds: number }
  >();
  for (const p of allCompleted) {
    const dayKey = toLocalDayKey(p.startedAt, timeZone);
    const prev = sessionsByDay.get(dayKey) ?? { sessions: 0, durationSeconds: 0 };
    prev.sessions += 1;
    prev.durationSeconds += p.duration ?? 0;
    sessionsByDay.set(dayKey, prev);
  }

  const streaks = computeStreaks(sessionsByDay.keys(), todayKey);
  const consistencyGrid = buildConsistencyGrid(sessionsByDay, todayKey);

  // Filter period & previous-period sessions using local calendar keys
  const days = rangeToDays(range);
  const startKey = days ? shiftDayKey(todayKey, -(days - 1)) : null;
  const prevEndKey = startKey ? shiftDayKey(startKey, -1) : null;
  const prevStartKey =
    days && prevEndKey ? shiftDayKey(prevEndKey, -(days - 1)) : null;

  const periodPractices = startKey
    ? allCompleted.filter((p) => toLocalDayKey(p.startedAt, timeZone) >= startKey)
    : allCompleted;

  const previousPractices =
    prevStartKey && prevEndKey
      ? allCompleted.filter((p) => {
          const k = toLocalDayKey(p.startedAt, timeZone);
          return k >= prevStartKey && k <= prevEndKey;
        })
      : [];

  const periodDurationSeconds = periodPractices.reduce(
    (sum, p) => sum + (p.duration ?? 0),
    0,
  );
  const prevDurationSeconds = previousPractices.reduce(
    (sum, p) => sum + (p.duration ?? 0),
    0,
  );

  const periodActiveDays = new Set(
    periodPractices.map((p) => toLocalDayKey(p.startedAt, timeZone)),
  ).size;

  const avgDurationSeconds =
    periodPractices.length > 0
      ? Math.round(periodDurationSeconds / periodPractices.length)
      : 0;

  // Query set-level data only for sessions in the active period (or volume window)
  const volumeCutoffKey =
    range === "7d"
      ? shiftDayKey(todayKey, -6)
      : range === "30d"
        ? shiftDayKey(todayKey, -35)
        : range === "90d"
          ? shiftDayKey(todayKey, -91)
          : null;

  const relevantIds = new Set<string>();
  for (const p of periodPractices) relevantIds.add(p.id);
  if (volumeCutoffKey) {
    for (const p of allCompleted) {
      if (toLocalDayKey(p.startedAt, timeZone) >= volumeCutoffKey) {
        relevantIds.add(p.id);
      }
    }
  }

  const periodIdSet = new Set(periodPractices.map((p) => p.id));
  const setsByPracticeId = new Map<string, number>();
  let setsCompleted = 0;
  let setsSkipped = 0;

  const movementMap = new Map<
    string,
    {
      movementId: string;
      movementName: string;
      movementType: "timed" | "reps" | "weighted" | "resistance_band";
      setsCompleted: number;
      setsSkipped: number;
      totalValue: number;
    }
  >();

  if (relevantIds.size > 0) {
    const dataRows = await db
      .select({
        practiceLogId: practiceData.practiceLogId,
        movementId: practiceData.movementId,
        movementName: practiceData.movementName,
        movementType: practiceData.movementType,
        status: practiceData.status,
        value: practiceData.value,
      })
      .from(practiceData)
      .where(inArray(practiceData.practiceLogId, Array.from(relevantIds)));

    for (const row of dataRows) {
      if (row.status === "completed") {
        setsByPracticeId.set(
          row.practiceLogId,
          (setsByPracticeId.get(row.practiceLogId) ?? 0) + 1,
        );
      }

      if (!periodIdSet.has(row.practiceLogId)) continue;

      if (row.status === "completed") {
        setsCompleted += 1;
      } else {
        setsSkipped += 1;
      }

      const existing = movementMap.get(row.movementId) ?? {
        movementId: row.movementId,
        movementName: row.movementName,
        movementType: row.movementType,
        setsCompleted: 0,
        setsSkipped: 0,
        totalValue: 0,
      };
      if (row.status === "completed") {
        existing.setsCompleted += 1;
        existing.totalValue += row.value;
      } else {
        existing.setsSkipped += 1;
      }
      movementMap.set(row.movementId, existing);
    }
  }

  const totalSetsAttempted = setsCompleted + setsSkipped;
  const completionRatePercent =
    totalSetsAttempted > 0
      ? Math.round((setsCompleted / totalSetsAttempted) * 100)
      : null;

  // Top routines in period
  const routineCounts = new Map<
    string,
    {
      routineId: string;
      routineName: string;
      sessions: number;
      totalDurationSeconds: number;
    }
  >();
  for (const p of periodPractices) {
    const prev = routineCounts.get(p.routineId) ?? {
      routineId: p.routineId,
      routineName: p.routineName ?? "Unknown",
      sessions: 0,
      totalDurationSeconds: 0,
    };
    prev.sessions += 1;
    prev.totalDurationSeconds += p.duration ?? 0;
    routineCounts.set(p.routineId, prev);
  }

  const topRoutines = Array.from(routineCounts.values())
    .sort((a, b) => b.sessions - a.sessions || b.totalDurationSeconds - a.totalDurationSeconds)
    .slice(0, 6)
    .map((r) => ({
      ...r,
      totalDurationFormatted: formatDuration(r.totalDurationSeconds),
      avgDurationSeconds:
        r.sessions > 0 ? Math.round(r.totalDurationSeconds / r.sessions) : 0,
      sharePercent:
        periodPractices.length > 0
          ? Math.round((r.sessions / periodPractices.length) * 100)
          : 0,
    }));

  const topMovements = Array.from(movementMap.values())
    .filter((m) => m.setsCompleted > 0)
    .sort((a, b) => b.setsCompleted - a.setsCompleted || b.totalValue - a.totalValue)
    .slice(0, 6)
    .map((m) => {
      const total = m.setsCompleted + m.setsSkipped;
      return {
        ...m,
        completionRatePercent: total > 0 ? Math.round((m.setsCompleted / total) * 100) : 100,
      };
    });

  const volumeSeries = buildVolumeSeries(
    allCompleted,
    setsByPracticeId,
    range,
    timeZone,
    todayKey,
  );

  return {
    range,
    timeZone,
    allTime: {
      totalSessions: allCompleted.length,
      totalDurationSeconds,
      totalDurationFormatted: formatDuration(totalDurationSeconds),
      firstPracticeAt: firstPractice?.startedAt ?? null,
      lastPracticeAt: lastPractice?.startedAt ?? null,
      daysSinceLastPractice,
    },
    period: {
      sessions: periodPractices.length,
      activeDays: periodActiveDays,
      totalDurationSeconds: periodDurationSeconds,
      totalDurationFormatted: formatDuration(periodDurationSeconds),
      avgDurationSeconds,
      avgDurationFormatted: formatDuration(avgDurationSeconds),
      setsCompleted,
      setsSkipped,
      completionRatePercent,
      deltaDurationPercent: computePeriodDelta(
        periodDurationSeconds,
        prevDurationSeconds,
        range,
      ),
      deltaSessionsPercent: computePeriodDelta(
        periodPractices.length,
        previousPractices.length,
        range,
      ),
    },
    streaks,
    consistencyGrid,
    volumeSeries,
    topRoutines,
    topMovements,
  };
}
