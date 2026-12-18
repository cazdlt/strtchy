import { error, redirect } from "@sveltejs/kit";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db } from "#lib/db/index.ts";
import { practiceLogs, routines } from "#lib/db/schema.ts";
import { getOrCreateGuestId } from "#lib/server/guest.ts";
import { logEvent } from "#lib/server/logger.ts";
import { localizePath } from "#lib/i18n/config.ts";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params, locals, cookies }) => {
  const routine = await db.query.routines.findFirst({
    where: eq(routines.id, params.id),
  });

  if (!routine) {
    throw error(404, "Routine not found");
  }

  if (routine.isCustom && (!locals.user || routine.userId !== locals.user.id)) {
    throw error(404, "Routine not found");
  }

  const practiceId = nanoid();
  const guestId = locals.user ? null : getOrCreateGuestId(cookies);

  await db.insert(practiceLogs).values({
    id: practiceId,
    routineId: routine.id,
    userId: locals.user?.id ?? null,
    guestId,
    startedAt: new Date(),
  });

  logEvent("practice_started", {
    requestId: locals.requestId,
    routineId: routine.id,
    practiceId,
    isGuest: !locals.user,
    isCustomRoutine: routine.isCustom,
    source: "direct_play_link",
  });

  redirect(302, localizePath(`/practice/${practiceId}`, locals.locale));
};
