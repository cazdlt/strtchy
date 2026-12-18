export type AnalyticsRange = "7d" | "30d" | "90d" | "all";
export type StreakStatus = "active_today" | "at_risk" | "inactive";

export interface ConsistencyCell {
  date: string; // YYYY-MM-DD in user's IANA timeZone
  sessions: number;
  durationSeconds: number;
  level: 0 | 1 | 2 | 3;
  isFuture: boolean;
}

export interface VolumeBucket {
  key: string;
  label: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  sessions: number;
  durationSeconds: number;
  setsCompleted: number;
  isCurrent: boolean;
}

export interface PracticeAnalytics {
  range: AnalyticsRange;
  timeZone: string;
  allTime: {
    totalSessions: number;
    totalDurationSeconds: number;
    totalDurationFormatted: string;
    firstPracticeAt: Date | null;
    lastPracticeAt: Date | null;
    daysSinceLastPractice: number | null;
  };
  period: {
    sessions: number;
    activeDays: number;
    totalDurationSeconds: number;
    totalDurationFormatted: string;
    avgDurationSeconds: number;
    avgDurationFormatted: string;
    setsCompleted: number;
    setsSkipped: number;
    completionRatePercent: number | null;
    deltaDurationPercent: number | null;
    deltaSessionsPercent: number | null;
  };
  streaks: {
    currentDays: number;
    longestDays: number;
    status: StreakStatus;
  };
  consistencyGrid: ConsistencyCell[];
  volumeSeries: VolumeBucket[];
  topRoutines: Array<{
    routineId: string;
    routineName: string;
    sessions: number;
    totalDurationSeconds: number;
    totalDurationFormatted: string;
    avgDurationSeconds: number;
    sharePercent: number;
  }>;
  topMovements: Array<{
    movementId: string;
    movementName: string;
    movementType: "timed" | "reps" | "weighted" | "resistance_band";
    setsCompleted: number;
    setsSkipped: number;
    completionRatePercent: number;
    totalValue: number;
  }>;
}

export interface AnalyticsSessionInput {
  id: string;
  routineId: string;
  routineName: string | null;
  startedAt: Date;
  completedAt: Date | null;
  duration: number | null;
}

const VALID_RANGES = new Set<AnalyticsRange>(["7d", "30d", "90d", "all"]);
const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/**
 * Validates and normalizes an analytics range query parameter.
 */
export function parseAnalyticsRange(raw?: string | null): AnalyticsRange {
  if (raw && VALID_RANGES.has(raw as AnalyticsRange)) {
    return raw as AnalyticsRange;
  }
  return "30d";
}

/**
 * Returns the lookback window in days for bounded ranges, or null for `all`.
 */
export function rangeToDays(range: AnalyticsRange): number | null {
  switch (range) {
    case "7d":
      return 7;
    case "30d":
      return 30;
    case "90d":
      return 90;
    case "all":
      return null;
  }
}

/**
 * Validates an IANA time zone string using `Intl.DateTimeFormat`, falling back to `UTC`.
 */
export function resolveTimeZone(raw?: string | null): string {
  const candidate = raw?.trim();
  if (!candidate) return "UTC";
  try {
    Intl.DateTimeFormat(undefined, { timeZone: candidate });
    return candidate;
  } catch {
    return "UTC";
  }
}

/**
 * Formats a Date as a local calendar key (`YYYY-MM-DD`) in the given IANA time zone.
 * Uses `Intl.DateTimeFormat("en-CA")` so historical DST transitions are handled accurately.
 */
export function toLocalDayKey(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * Shifts a `YYYY-MM-DD` calendar key by `deltaDays` without DST drift.
 */
export function shiftDayKey(dayKey: string, deltaDays: number): string {
  const [y, m, d] = dayKey.split("-").map(Number);
  const shifted = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return shifted.toISOString().slice(0, 10);
}

/**
 * Computes day-of-week index (0 = Monday .. 6 = Sunday) for a `YYYY-MM-DD` key.
 */
function dayOfWeekMon0(dayKey: string): number {
  const [y, m, d] = dayKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (dt.getUTCDay() + 6) % 7;
}

/**
 * Formats a `YYYY-MM-DD` key into a compact label (e.g. `Dec 15`).
 */
function formatShortDayLabel(dayKey: string): string {
  const [, m, d] = dayKey.split("-").map(Number);
  return `${MONTH_SHORT[m - 1]} ${d}`;
}

/**
 * Computes current and longest daily practice streaks with `active_today` / `at_risk` / `inactive` status.
 * If the user practiced yesterday but not yet today, the streak remains alive as `at_risk`
 * so the UI motivates today's session instead of showing 0 mid-day.
 */
export function computeStreaks(
  dayKeys: Iterable<string>,
  todayKey: string,
): { currentDays: number; longestDays: number; status: StreakStatus } {
  const uniqueDays = Array.from(new Set(dayKeys)).sort();
  if (uniqueDays.length === 0) {
    return { currentDays: 0, longestDays: 0, status: "inactive" };
  }

  const daySet = new Set(uniqueDays);

  let longestDays = 1;
  let run = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    if (shiftDayKey(uniqueDays[i - 1], 1) === uniqueDays[i]) {
      run += 1;
      if (run > longestDays) longestDays = run;
    } else {
      run = 1;
    }
  }

  const yesterdayKey = shiftDayKey(todayKey, -1);
  let status: StreakStatus = "inactive";
  let anchorKey: string | null = null;

  if (daySet.has(todayKey)) {
    status = "active_today";
    anchorKey = todayKey;
  } else if (daySet.has(yesterdayKey)) {
    status = "at_risk";
    anchorKey = yesterdayKey;
  }

  let currentDays = 0;
  if (anchorKey) {
    let cursor = anchorKey;
    while (daySet.has(cursor)) {
      currentDays += 1;
      cursor = shiftDayKey(cursor, -1);
    }
  }

  return { currentDays, longestDays, status };
}

/**
 * Maps daily session counts and duration to a 0..3 visual intensity level.
 */
function intensityLevel(sessions: number, durationSeconds: number): 0 | 1 | 2 | 3 {
  if (sessions <= 0) return 0;
  if (durationSeconds >= 1500) return 3; // 25m+
  if (durationSeconds >= 600) return 2; // 10m–24m
  return 1;
}

/**
 * Builds an 84-day (12 weeks, Mon–Sun aligned) consistency matrix ending on the current week's Sunday.
 */
export function buildConsistencyGrid(
  sessionsByDay: Map<string, { sessions: number; durationSeconds: number }>,
  todayKey: string,
): ConsistencyCell[] {
  const dow = dayOfWeekMon0(todayKey);
  const currentWeekSunday = shiftDayKey(todayKey, 6 - dow);
  const gridStart = shiftDayKey(currentWeekSunday, -83);

  const cells: ConsistencyCell[] = [];
  for (let i = 0; i < 84; i++) {
    const date = shiftDayKey(gridStart, i);
    const isFuture = date > todayKey;
    const stats = isFuture ? undefined : sessionsByDay.get(date);
    const sessions = stats?.sessions ?? 0;
    const durationSeconds = stats?.durationSeconds ?? 0;
    cells.push({
      date,
      sessions,
      durationSeconds,
      level: isFuture ? 0 : intensityLevel(sessions, durationSeconds),
      isFuture,
    });
  }

  return cells;
}

/**
 * Builds time-bucketed volume series (`7d` daily, `30d`/`90d` weekly, `all` monthly).
 */
export function buildVolumeSeries(
  sessions: AnalyticsSessionInput[],
  setsByPracticeId: Map<string, number>,
  range: AnalyticsRange,
  timeZone: string,
  todayKey: string,
): VolumeBucket[] {
  if (range === "7d") {
    const buckets: VolumeBucket[] = [];
    for (let i = -6; i <= 0; i++) {
      const dayKey = shiftDayKey(todayKey, i);
      buckets.push({
        key: dayKey,
        label: formatShortDayLabel(dayKey),
        startDate: dayKey,
        endDate: dayKey,
        sessions: 0,
        durationSeconds: 0,
        setsCompleted: 0,
        isCurrent: dayKey === todayKey,
      });
    }

    const byKey = new Map(buckets.map((b) => [b.key, b]));
    for (const s of sessions) {
      const dayKey = toLocalDayKey(s.startedAt, timeZone);
      const bucket = byKey.get(dayKey);
      if (bucket) {
        bucket.sessions += 1;
        bucket.durationSeconds += s.duration ?? 0;
        bucket.setsCompleted += setsByPracticeId.get(s.id) ?? 0;
      }
    }
    return buckets;
  }

  if (range === "30d" || range === "90d") {
    const weekCount = range === "30d" ? 5 : 13;
    const dow = dayOfWeekMon0(todayKey);
    const currentMonday = shiftDayKey(todayKey, -dow);
    const buckets: VolumeBucket[] = [];

    for (let w = weekCount - 1; w >= 0; w--) {
      const startDate = shiftDayKey(currentMonday, -w * 7);
      const endDate = shiftDayKey(startDate, 6);
      buckets.push({
        key: startDate,
        label: formatShortDayLabel(startDate),
        startDate,
        endDate,
        sessions: 0,
        durationSeconds: 0,
        setsCompleted: 0,
        isCurrent: w === 0,
      });
    }

    for (const s of sessions) {
      const dayKey = toLocalDayKey(s.startedAt, timeZone);
      for (const bucket of buckets) {
        if (dayKey >= bucket.startDate && dayKey <= bucket.endDate) {
          bucket.sessions += 1;
          bucket.durationSeconds += s.duration ?? 0;
          bucket.setsCompleted += setsByPracticeId.get(s.id) ?? 0;
          break;
        }
      }
    }
    return buckets;
  }

  // `all` range: up to 12 most recent monthly buckets
  const currentMonth = todayKey.slice(0, 7);
  const [curYear, curMonthNum] = currentMonth.split("-").map(Number);

  let earliestMonth = currentMonth;
  for (const s of sessions) {
    const mKey = toLocalDayKey(s.startedAt, timeZone).slice(0, 7);
    if (mKey < earliestMonth) earliestMonth = mKey;
  }

  const monthKeys: string[] = [];
  for (let offset = 11; offset >= 0; offset--) {
    const d = new Date(Date.UTC(curYear, curMonthNum - 1 - offset, 1));
    const key = d.toISOString().slice(0, 7);
    if (key >= earliestMonth || offset === 0) {
      monthKeys.push(key);
    }
  }

  const buckets: VolumeBucket[] = monthKeys.map((mKey) => {
    const [y, m] = mKey.split("-").map(Number);
    const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return {
      key: mKey,
      label: `${MONTH_SHORT[m - 1]} '${String(y).slice(2)}`,
      startDate: `${mKey}-01`,
      endDate: `${mKey}-${String(lastDay).padStart(2, "0")}`,
      sessions: 0,
      durationSeconds: 0,
      setsCompleted: 0,
      isCurrent: mKey === currentMonth,
    };
  });

  const byMonth = new Map(buckets.map((b) => [b.key, b]));
  for (const s of sessions) {
    const mKey = toLocalDayKey(s.startedAt, timeZone).slice(0, 7);
    const bucket = byMonth.get(mKey);
    if (bucket) {
      bucket.sessions += 1;
      bucket.durationSeconds += s.duration ?? 0;
      bucket.setsCompleted += setsByPracticeId.get(s.id) ?? 0;
    }
  }

  return buckets;
}

/**
 * Computes percentage change between current and previous period values.
 * Returns `null` for `all` range or when the previous period had zero activity.
 */
export function computePeriodDelta(
  current: number,
  previous: number,
  range: AnalyticsRange,
): number | null {
  if (range === "all" || previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}
