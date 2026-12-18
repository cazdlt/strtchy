import { db } from "#lib/db/index.ts";
import { feedback, practiceLogs, user } from "#lib/db/schema.ts";
import { and, count, desc, eq, gte, isNotNull, isNull, like, or, sql } from "drizzle-orm";

export type FeedbackCategoryFilter = "all" | "bug" | "idea" | "friction" | "other";

export interface AdminOverviewStats {
  totalUsers: number;
  activeUsers7d: number;
  activeUsers30d: number;
  practices7d: number;
  practices30d: number;
  guestPractices30d: number;
  totalFeedback: number;
}

export interface AdminFeedbackRow {
  id: string;
  userId: string | null;
  userName: string | null;
  userEmail: string | null;
  guestId: string | null;
  email: string | null;
  category: "bug" | "idea" | "friction" | "other";
  message: string;
  pageUrl: string | null;
  userAgent: string | null;
  createdAt: Date;
}

export interface AdminUserRow {
  id: string;
  email: string;
  name: string | null;
  username: string | null;
  role: string;
  banned: boolean;
  banReason: string | null;
  banExpires: Date | null;
  createdAt: Date;
  completedPractices: number;
}

/**
 * Aggregates high-level operational metrics for the `/admin` overview strip.
 */
export async function getAdminOverviewStats(): Promise<AdminOverviewStats> {
  const now = Date.now();
  const cutoff7d = new Date(now - 7 * 86400000);
  const cutoff30d = new Date(now - 30 * 86400000);

  const [
    [totalUsersRow],
    [active7dRow],
    [active30dRow],
    [practices7dRow],
    [practices30dRow],
    [guest30dRow],
    [feedbackRow],
  ] = await Promise.all([
    db.select({ total: count() }).from(user),
    db
      .select({
        total: sql<number>`count(distinct ${practiceLogs.userId})`,
      })
      .from(practiceLogs)
      .where(
        and(
          isNotNull(practiceLogs.userId),
          isNotNull(practiceLogs.completedAt),
          gte(practiceLogs.startedAt, cutoff7d),
        ),
      ),
    db
      .select({
        total: sql<number>`count(distinct ${practiceLogs.userId})`,
      })
      .from(practiceLogs)
      .where(
        and(
          isNotNull(practiceLogs.userId),
          isNotNull(practiceLogs.completedAt),
          gte(practiceLogs.startedAt, cutoff30d),
        ),
      ),
    db
      .select({ total: count() })
      .from(practiceLogs)
      .where(
        and(
          isNotNull(practiceLogs.completedAt),
          gte(practiceLogs.startedAt, cutoff7d),
        ),
      ),
    db
      .select({ total: count() })
      .from(practiceLogs)
      .where(
        and(
          isNotNull(practiceLogs.completedAt),
          gte(practiceLogs.startedAt, cutoff30d),
        ),
      ),
    db
      .select({ total: count() })
      .from(practiceLogs)
      .where(
        and(
          isNull(practiceLogs.userId),
          isNotNull(practiceLogs.guestId),
          gte(practiceLogs.startedAt, cutoff30d),
        ),
      ),
    db.select({ total: count() }).from(feedback),
  ]);

  return {
    totalUsers: totalUsersRow?.total ?? 0,
    activeUsers7d: Number(active7dRow?.total ?? 0),
    activeUsers30d: Number(active30dRow?.total ?? 0),
    practices7d: practices7dRow?.total ?? 0,
    practices30d: practices30dRow?.total ?? 0,
    guestPractices30d: guest30dRow?.total ?? 0,
    totalFeedback: feedbackRow?.total ?? 0,
  };
}

/**
 * Lists feedback submissions with optional category filtering and pagination.
 */
export async function listFeedback(options: {
  category?: FeedbackCategoryFilter;
  limit?: number;
  offset?: number;
} = {}): Promise<{ items: AdminFeedbackRow[]; total: number }> {
  const category = options.category ?? "all";
  const limit = Math.min(Math.max(options.limit ?? 25, 1), 100);
  const offset = Math.max(options.offset ?? 0, 0);

  const whereClause =
    category !== "all" ? eq(feedback.category, category) : undefined;

  const [[countRow], rows] = await Promise.all([
    db.select({ total: count() }).from(feedback).where(whereClause),
    db
      .select({
        id: feedback.id,
        userId: feedback.userId,
        userName: user.name,
        userEmail: user.email,
        guestId: feedback.guestId,
        email: feedback.email,
        category: feedback.category,
        message: feedback.message,
        pageUrl: feedback.pageUrl,
        userAgent: feedback.userAgent,
        createdAt: feedback.createdAt,
      })
      .from(feedback)
      .leftJoin(user, eq(feedback.userId, user.id))
      .where(whereClause)
      .orderBy(desc(feedback.createdAt))
      .limit(limit)
      .offset(offset),
  ]);

  return {
    items: rows,
    total: countRow?.total ?? 0,
  };
}

/**
 * Permanently deletes a feedback entry by ID. Returns true if a row was removed.
 */
export async function deleteFeedback(id: string): Promise<boolean> {
  const deleted = await db
    .delete(feedback)
    .where(eq(feedback.id, id))
    .returning({ id: feedback.id });
  return deleted.length > 0;
}

/**
 * Lists registered users with completed practice counts and optional search filter.
 */
export async function listUsers(options: {
  search?: string;
  limit?: number;
  offset?: number;
} = {}): Promise<{ items: AdminUserRow[]; total: number }> {
  const search = options.search?.trim() || "";
  const limit = Math.min(Math.max(options.limit ?? 25, 1), 100);
  const offset = Math.max(options.offset ?? 0, 0);

  const pattern = `%${search}%`;
  const whereClause = search
    ? or(
        like(user.email, pattern),
        like(user.name, pattern),
        like(user.username, pattern),
      )
    : undefined;

  const [[countRow], rows] = await Promise.all([
    db.select({ total: count() }).from(user).where(whereClause),
    db
      .select({
        id: user.id,
        email: user.email,
        name: user.name,
        username: user.username,
        role: user.role,
        banned: user.banned,
        banReason: user.banReason,
        banExpires: user.banExpires,
        createdAt: user.createdAt,
        completedPractices:
          sql<number>`count(case when ${practiceLogs.completedAt} is not null then 1 end)`.as(
            "completed_practices",
          ),
      })
      .from(user)
      .leftJoin(practiceLogs, eq(user.id, practiceLogs.userId))
      .where(whereClause)
      .groupBy(user.id)
      .orderBy(desc(user.createdAt))
      .limit(limit)
      .offset(offset),
  ]);

  return {
    items: rows.map((row) => ({
      ...row,
      completedPractices: Number(row.completedPractices ?? 0),
    })),
    total: countRow?.total ?? 0,
  };
}
