import { json } from "@sveltejs/kit";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "#lib/db/index.ts";
import { feedback } from "#lib/db/schema.ts";
import { getGuestId } from "#lib/server/guest.ts";
import { checkRateLimit } from "#lib/server/rate-limit.ts";
import { logger } from "#lib/server/logger.ts";
import type { RequestEvent } from "./$types";

const FEEDBACK_RATE_LIMIT = 5;
const FEEDBACK_RATE_WINDOW_MS = 60_000;

const feedbackSchema = z.object({
  category: z.enum(["bug", "idea", "friction", "other"]).default("other"),
  message: z
    .string()
    .trim()
    .min(3, "Please enter at least 3 characters.")
    .max(2000, "Message must be 2000 characters or fewer."),
  email: z
    .union([
      z.string().trim().email("Please enter a valid email address."),
      z.literal(""),
    ])
    .optional()
    .transform((val) => (val ? val : null)),
  pageUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((val) => (val ? val : null)),
});

function getClientIp(event: RequestEvent): string {
  try {
    return event.getClientAddress();
  } catch {
    return (
      event.request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown"
    );
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function sendResendNotification(params: {
  id: string;
  category: string;
  message: string;
  email: string | null;
  userId: string | null;
  guestId: string | null;
  pageUrl: string | null;
  userAgent: string | null;
  requestId?: string;
}): Promise<void> {
  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) return;

  const toEmail =
    process.env.FEEDBACK_TO_EMAIL ||
    process.env.RESEND_FROM_EMAIL ||
    "strtchy@kolibrika.com";
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "Strtchy <strtchy@kolibrika.com>";

  const subjectSnippet = params.message.replace(/\s+/g, " ").slice(0, 60);
  const subject = `[Strtchy Feedback: ${params.category}] ${subjectSnippet}${params.message.length > 60 ? "..." : ""}`;

  const html = `
    <h2>New Strtchy Feedback</h2>
    <p><strong>Category:</strong> ${escapeHtml(params.category)}</p>
    <p><strong>Message:</strong></p>
    <pre style="white-space:pre-wrap;font-family:sans-serif;background:#f5f1ea;padding:12px;border:1px solid #d4cfc4;">${escapeHtml(params.message)}</pre>
    <ul>
      <li><strong>Feedback ID:</strong> ${escapeHtml(params.id)}</li>
      <li><strong>Email:</strong> ${escapeHtml(params.email ?? "Not provided")}</li>
      <li><strong>User ID:</strong> ${escapeHtml(params.userId ?? "Guest/Anon")}</li>
      <li><strong>Guest ID:</strong> ${escapeHtml(params.guestId ?? "None")}</li>
      <li><strong>Page URL:</strong> ${escapeHtml(params.pageUrl ?? "Unknown")}</li>
      <li><strong>User-Agent:</strong> ${escapeHtml(params.userAgent ?? "Unknown")}</li>
    </ul>
  `;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        ...(params.email ? { reply_to: params.email } : {}),
        subject,
        html,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      logger.error("feedback_resend_failed", new Error(errorBody), {
        requestId: params.requestId,
        feedbackId: params.id,
        status: response.status,
      });
    }
  } catch (err) {
    logger.error("feedback_resend_error", err, {
      requestId: params.requestId,
      feedbackId: params.id,
    });
  }
}

export async function POST(event: RequestEvent) {
  const ip = getClientIp(event);
  const rateLimit = checkRateLimit(
    `feedback:${ip}`,
    FEEDBACK_RATE_LIMIT,
    FEEDBACK_RATE_WINDOW_MS,
  );

  if (!rateLimit.allowed) {
    logger.warn("rate_limit_exceeded", {
      requestId: event.locals.requestId,
      scope: "feedback",
      path: event.url.pathname,
    });
    return json(
      { success: false, error: "Too many feedback submissions. Please try again shortly." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      },
    );
  }

  let body: unknown;
  try {
    body = await event.request.json();
  } catch {
    return json(
      { success: false, error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return json(
      {
        success: false,
        error: firstIssue?.message || "Invalid feedback submission.",
      },
      { status: 400 },
    );
  }

  const feedbackId = nanoid();
  const userId = event.locals.user?.id ?? null;
  const guestId = getGuestId(event.cookies);
  const email = parsed.data.email ?? event.locals.user?.email ?? null;
  const pageUrl = parsed.data.pageUrl ?? null;
  const userAgent = event.request.headers.get("user-agent");

  try {
    await db.insert(feedback).values({
      id: feedbackId,
      userId,
      guestId,
      email,
      category: parsed.data.category,
      message: parsed.data.message,
      pageUrl,
      userAgent,
      createdAt: new Date(),
    });
  } catch (err) {
    logger.error("feedback_insert_error", err, {
      requestId: event.locals.requestId,
    });
    return json(
      { success: false, error: "Could not save feedback. Please try again." },
      { status: 500 },
    );
  }

  await sendResendNotification({
    id: feedbackId,
    category: parsed.data.category,
    message: parsed.data.message,
    email,
    userId,
    guestId,
    pageUrl,
    userAgent,
    requestId: event.locals.requestId,
  });

  logger.info("feedback_submitted", {
    requestId: event.locals.requestId,
    feedbackId,
    category: parsed.data.category,
    authenticated: Boolean(userId),
  });

  return json({ success: true, id: feedbackId }, { status: 201 });
}
