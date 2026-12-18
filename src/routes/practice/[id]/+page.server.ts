import { db } from "#lib/db/index.ts";
import {
  practiceLogs,
  practiceData,
  routineMovements,
  routines,
  movements,
  user,
} from "#lib/db/schema.ts";
import { eq, desc, and, sql, or } from "drizzle-orm";
import { fail, redirect, error } from "@sveltejs/kit";
import type { PageServerLoad, RequestEvent } from "./$types";
import { nanoid } from "nanoid";
import { canAccessPractice } from "#lib/server/guest.ts";
import { logEvent } from "#lib/server/logger.ts";

export const load: PageServerLoad = async ({
  params,
  locals,
  cookies,
  depends,
}) => {
  depends("app:practice");

  const practice = await db.query.practiceLogs.findFirst({
    where: eq(practiceLogs.id, params.id),
    with: {
      routine: true,
    },
  });

  if (!practice || !canAccessPractice(practice, locals.user?.id, cookies)) {
    if (!locals.user) {
      throw redirect(302, `/login?redirectTo=/practice/${params.id}`);
    }
    throw error(404, "Practice not found");
  }

  const isReadOnly = !!practice.completedAt;

  // User preferences
  let userPrefs = null;
  if (locals.user?.id) {
    const userData = await db.query.user.findFirst({
      where: eq(user.id, locals.user.id),
      columns: { preferences: true },
    });
    userPrefs = userData?.preferences;
  }

  // All routine movements
  const allRoutineMovements = await db.query.routineMovements.findMany({
    where: eq(routineMovements.routineId, practice.routineId),
    with: {
      movement: true,
    },
    orderBy: routineMovements.order,
  });

  // Existing practice data (for resuming)
  const existingPracticeData = isReadOnly
    ? await db.query.practiceData.findMany({
        where: eq(practiceData.practiceLogId, params.id),
        orderBy: [practiceData.order, practiceData.setNumber],
      })
    : [];

  // All movements for add modal (built-in or user's own)
  const movementWhere = locals.user
    ? or(eq(movements.isCustom, false), eq(movements.userId, locals.user.id))
    : eq(movements.isCustom, false);

  const allMovements = await db
    .select()
    .from(movements)
    .where(movementWhere)
    .orderBy(movements.name);

  // Group by type for add modal
  const groupedMovements: Record<string, typeof allMovements> = {
    Timed: [],
    Repetitions: [],
    Weighted: [],
    "Resistance Band": [],
  };
  for (const movement of allMovements) {
    if (movement.type === "timed") groupedMovements.Timed.push(movement);
    else if (movement.type === "reps") groupedMovements.Repetitions.push(movement);
    else if (movement.type === "weighted") groupedMovements.Weighted.push(movement);
    else if (movement.type === "resistance_band") groupedMovements["Resistance Band"].push(movement);
  }

  // Equipment
  const allEquipment = new Set<string>();
  for (const rm of allRoutineMovements) {
    if (rm.movement.equipment && Array.isArray(rm.movement.equipment)) {
      for (const item of rm.movement.equipment) allEquipment.add(item);
    }
  }

  // Transient movements if modified before starting
  let transientMovements = null;
  if (practice.notes && !isReadOnly) {
    try {
      const parsed = JSON.parse(practice.notes);
      if (Array.isArray(parsed?.transientMovements)) {
        transientMovements = parsed.transientMovements;
      }
    } catch {}
  }

  return {
    practice,
    allRoutineMovements,
    transientMovements,
    existingPracticeData,
    userPrefs,
    isReadOnly,
    isGuest: !locals.user,
    groupedMovements,
    equipment: Array.from(allEquipment).sort(),
  };
};

export const actions = {
  completePractice: async ({ request, params, locals, cookies }: RequestEvent) => {
    const formData = await request.formData();
    const notes = formData.get("notes") as string;
    const dataJson = formData.get("practiceData") as string;
    const durationStr = formData.get("duration") as string;

    const practice = await db.query.practiceLogs.findFirst({
      where: eq(practiceLogs.id, params.id),
    });
    if (!practice || !canAccessPractice(practice, locals.user?.id, cookies)) {
      if (!locals.user) return fail(401, { error: "Unauthorized" });
      return fail(404, { error: "Practice not found" });
    }

    const duration = durationStr != null && durationStr !== ''
      ? parseInt(durationStr)
      : Math.floor((Date.now() - practice.startedAt.getTime()) / 1000);
    const completedAt = new Date();

    // Update practice log
    await db.update(practiceLogs).set({
      completedAt,
      duration,
      notes: notes || null,
    }).where(eq(practiceLogs.id, params.id));

    // Batch insert all practice data
    if (dataJson) {
      const rows = JSON.parse(dataJson) as Array<{
        movementId: string;
        movementName: string;
        movementType: string;
        targetType: string;
        targetValue: number;
        order: number;
        setNumber: number;
        side: string | null;
        value: number;
        weight: number | null;
        weightUnit: string | null;
        rating: number | null;
        status: "completed" | "skipped";
      }>;

      if (rows.length > 0) {
        await db.insert(practiceData).values(
          rows.map((r) => ({
            id: nanoid(),
            practiceLogId: params.id,
            movementId: r.movementId,
            movementName: r.movementName,
            movementType: r.movementType as "timed" | "reps" | "weighted" | "resistance_band",
            targetType: r.targetType as "reps" | "time",
            targetValue: r.targetValue,
            order: r.order,
            setNumber: r.setNumber,
            side: r.side as "left" | "right" | null,
            value: r.value,
            weight: r.weight,
            weightUnit: r.weightUnit as "lbs" | "kg" | "bodyweight" | null,
            rating: r.rating,
            status: r.status,
            completedAt,
          })),
        );
      }
    }

    logEvent("practice_completed", {
      requestId: locals.requestId,
      practiceId: params.id,
      routineId: practice.routineId,
      durationSec: duration,
      isGuest: !locals.user,
    });

    redirect(302, `/practice/${params.id}/summary`);
  },

  updatePracticeSettings: async ({ request, locals, cookies }: RequestEvent) => {
    const formData = await request.formData();
    const autoPlay = formData.get("autoPlay") === "true";
    const audioEnabled = formData.get("audioEnabled") === "true";
    const voiceEnabled = formData.get("voiceEnabled") === "true";
    const keepAwake = formData.get("keepAwake") === "true";
    const practiceId = formData.get("practiceId") as string;

    if (!practiceId) return fail(400, { error: "Missing practiceId" });

    const practice = await db.query.practiceLogs.findFirst({
      where: eq(practiceLogs.id, practiceId),
      with: { routine: true },
    });
    if (!practice || !canAccessPractice(practice, locals.user?.id, cookies)) {
      if (!locals.user) return fail(401, { error: "Unauthorized" });
      return fail(404, { error: "Practice not found" });
    }

    // Only update routine settings if the routine is custom and owned by user
    if (
      locals.user &&
      practice.routine.isCustom &&
      practice.routine.userId === locals.user.id
    ) {
      await db.update(routines).set({
        autoAdvance: autoPlay,
        audioEnabled,
        keepAwake,
      }).where(and(eq(routines.id, practice.routineId), eq(routines.userId, locals.user.id)));
    }

    if (locals.user?.id) {
      const userData = await db.query.user.findFirst({
        where: eq(user.id, locals.user.id),
        columns: { preferences: true },
      });
      await db.update(user).set({
        preferences: {
          ...(userData?.preferences || {}),
          autoAdvance: autoPlay,
          audioEnabled,
          voiceEnabled,
          keepAwake,
        },
      }).where(eq(user.id, locals.user.id));
    }

    return { success: true };
  },

  saveRoutineChanges: async ({ request, params, locals }: RequestEvent) => {
    if (!locals.user) return fail(401, { error: "Unauthorized" });

    const formData = await request.formData();
    const movementsJson = formData.get("movements") as string;

    if (!movementsJson) return fail(400, { error: "Missing movements data" });

    const practice = await db.query.practiceLogs.findFirst({
      where: eq(practiceLogs.id, params.id),
      with: { routine: true },
    });
    if (!practice || practice.userId !== locals.user.id) {
      return fail(404, { error: "Practice not found" });
    }

    if (!practice.routine.isCustom || practice.routine.userId !== locals.user.id) {
      return fail(403, { error: "Cannot modify built-in or other users' routines" });
    }

    const movementsData = JSON.parse(movementsJson) as Array<{
      id: string;
      movementId: string;
      target: { type: "time" | "reps"; value: number; unit?: string };
      sets: number;
      isBilateral: boolean;
      switchSidesDuration: number;
      weight?: number | null;
      weightUnit?: string | null;
      notes?: string | null;
    }>;

    // Delete all existing routine movements and re-insert
    await db.delete(routineMovements)
      .where(eq(routineMovements.routineId, practice.routineId));

    for (let i = 0; i < movementsData.length; i++) {
      const m = movementsData[i];
      await db.insert(routineMovements).values({
        id: m.id,
        routineId: practice.routineId,
        movementId: m.movementId,
        order: i,
        target: m.target,
        sets: m.sets,
        isBilateral: m.isBilateral,
        switchSidesDuration: m.switchSidesDuration,
        weight: m.weight ?? null,
        weightUnit: m.weightUnit as "lbs" | "kg" | "bodyweight" | null,
        notes: m.notes ?? null,
      });
    }

    return { success: true };
  },
};
