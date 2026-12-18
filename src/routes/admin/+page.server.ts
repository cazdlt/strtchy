import { fail } from "@sveltejs/kit";
import { auth } from "#lib/auth.ts";
import { db } from "#lib/db/index.ts";
import { user } from "#lib/db/schema.ts";
import {
  deleteFeedback,
  getAdminOverviewStats,
  listFeedback,
  listUsers,
  type FeedbackCategoryFilter,
} from "#lib/db/helpers/admin.ts";
import { requireAdmin } from "#lib/server/admin.ts";
import { logger } from "#lib/server/logger.ts";
import { eq } from "drizzle-orm";
import type { Actions, PageServerLoad } from "./$types";

const PAGE_SIZE = 25;
const VALID_CATEGORIES = new Set<FeedbackCategoryFilter>([
  "all",
  "bug",
  "idea",
  "friction",
  "other",
]);

function parseCategory(raw: string | null): FeedbackCategoryFilter {
  if (raw && VALID_CATEGORIES.has(raw as FeedbackCategoryFilter)) {
    return raw as FeedbackCategoryFilter;
  }
  return "all";
}

export const load: PageServerLoad = async ({ url, locals }) => {
  const adminUser = requireAdmin(locals, url.pathname, locals.locale);

  const tab = url.searchParams.get("tab") === "users" ? "users" : "feedback";
  const category = parseCategory(url.searchParams.get("category"));
  const search = url.searchParams.get("q")?.trim() ?? "";
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
  const offset = (page - 1) * PAGE_SIZE;

  const [overview, feedbackResult, usersResult] = await Promise.all([
    getAdminOverviewStats(),
    listFeedback({
      category,
      limit: PAGE_SIZE,
      offset: tab === "feedback" ? offset : 0,
    }),
    listUsers({
      search,
      limit: PAGE_SIZE,
      offset: tab === "users" ? offset : 0,
    }),
  ]);

  const activeTotal = tab === "feedback" ? feedbackResult.total : usersResult.total;
  const totalPages = Math.max(1, Math.ceil(activeTotal / PAGE_SIZE));

  return {
    user: adminUser,
    tab,
    category,
    search,
    overview,
    feedback: feedbackResult.items,
    feedbackTotal: feedbackResult.total,
    users: usersResult.items,
    usersTotal: usersResult.total,
    pagination: {
      page,
      totalPages,
      hasPrev: page > 1,
      hasNext: page < totalPages,
    },
  };
};

export const actions: Actions = {
  deleteFeedback: async ({ request, locals, url }) => {
    const adminUser = requireAdmin(locals, url.pathname, locals.locale);
    const formData = await request.formData();
    const feedbackId = String(formData.get("feedbackId") || "").trim();

    if (!feedbackId) {
      return fail(400, { error: "Feedback ID is required." });
    }

    const removed = await deleteFeedback(feedbackId);
    if (!removed) {
      return fail(404, { error: "Feedback entry not found." });
    }

    logger.info("admin_feedback_deleted", {
      requestId: locals.requestId,
      adminId: adminUser.id,
      feedbackId,
    });

    return { success: true, action: "deleteFeedback" };
  },

  setRole: async ({ request, locals, url }) => {
    const adminUser = requireAdmin(locals, url.pathname, locals.locale);
    const formData = await request.formData();
    const targetUserId = String(formData.get("userId") || "").trim();
    const nextRole = String(formData.get("role") || "").trim();

    if (!targetUserId || (nextRole !== "admin" && nextRole !== "user")) {
      return fail(400, { error: "Valid user ID and role are required." });
    }

    if (targetUserId === adminUser.id && nextRole !== "admin") {
      return fail(400, { error: "You cannot demote your own admin account." });
    }

    await db
      .update(user)
      .set({ role: nextRole, updatedAt: new Date() })
      .where(eq(user.id, targetUserId));

    logger.info("admin_user_role_updated", {
      requestId: locals.requestId,
      adminId: adminUser.id,
      targetUserId,
      role: nextRole,
    });

    return { success: true, action: "setRole" };
  },

  toggleBan: async ({ request, locals, url }) => {
    const adminUser = requireAdmin(locals, url.pathname, locals.locale);
    const formData = await request.formData();
    const targetUserId = String(formData.get("userId") || "").trim();
    const shouldBan = formData.get("banned") === "true";
    const banReason = String(formData.get("banReason") || "").trim();

    if (!targetUserId) {
      return fail(400, { error: "User ID is required." });
    }

    if (targetUserId === adminUser.id && shouldBan) {
      return fail(400, { error: "You cannot ban your own account." });
    }

    if (shouldBan) {
      await auth.api.banUser({
        headers: request.headers,
        body: {
          userId: targetUserId,
          banReason: banReason || "Banned by administrator",
        },
      });
    } else {
      await auth.api.unbanUser({
        headers: request.headers,
        body: {
          userId: targetUserId,
        },
      });
    }

    logger.info(shouldBan ? "admin_user_banned" : "admin_user_unbanned", {
      requestId: locals.requestId,
      adminId: adminUser.id,
      targetUserId,
    });

    return { success: true, action: "toggleBan" };
  },
};
