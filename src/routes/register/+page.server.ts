import { auth } from "#lib/auth.ts";
import { db } from "#lib/db/index.ts";
import { user } from "#lib/db/schema.ts";
import { eq } from "drizzle-orm";
import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "./$types";
import { generateApiKey } from "#lib/api/apiKey.ts";
import { claimGuestPractices } from "#lib/server/guest.ts";
import { logEvent, logger } from "#lib/server/logger.ts";

function getSafeRedirectTo(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/";
  }
  return raw;
}

export const load = async ({ url }: { url: URL }) => {
  const redirectTo = getSafeRedirectTo(url.searchParams.get("redirectTo"));
  const googleOAuthEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim(),
  );
  return { redirectTo, googleOAuthEnabled };
};

export const actions = {
  default: async ({ request, cookies, locals }: RequestEvent) => {
    const formData = await request.formData();
    const username = formData.get("username");
    const email = formData.get("email");
    const password = formData.get("password");

    if (!username || !email || !password) {
      return fail(400, { missing: true });
    }

    if (
      typeof username !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return fail(400, { invalid: true });
    }

    try {
      const result = await auth.api.signUpEmail({
        body: {
          email,
          password,
          name: username,
          username,
        },
      });

      // Generate API key for the new user
      const { plaintext, hash, prefix } = generateApiKey();

      // Get the user ID from the result or query for it
      let userId: string | undefined;
      if (
        result &&
        typeof result === "object" &&
        "user" in result &&
        result.user
      ) {
        userId = result.user.id;
      }

      if (!userId) {
        const userData = await db.query.user.findFirst({
          where: eq(user.email, email),
        });
        userId = userData?.id;
      }

      let claimedCount = 0;
      if (userId) {
        await db
          .update(user)
          .set({
            apiKeyHash: hash,
            apiKeyPrefix: prefix,
            apiKeyCreatedAt: new Date(),
          })
          .where(eq(user.id, userId));

        claimedCount = await claimGuestPractices(cookies, userId);
        logEvent("signup", {
          requestId: locals.requestId,
          userId,
          claimedGuestPractices: claimedCount,
        });
      }

      return {
        success: true,
        apiKey: plaintext,
        claimedGuestPractices: claimedCount > 0,
      };
    } catch (e: any) {
      if (e && typeof e === "object" && "location" in e) {
        throw e;
      }
      logger.error("registration_error", e, { requestId: locals.requestId });
      const message = e?.message || "Registration failed";
      return fail(400, { error: message });
    }
  },
};
