import { json } from "@sveltejs/kit";
import { db } from "#lib/db/index.ts";
import { routines, routineMovements } from "#lib/db/schema.ts";
import { eq } from "drizzle-orm";
import { validateBearerToken, requireAuth } from "#lib/api/auth.ts";
import { formatZodError, formatApiError } from "#lib/api/errors.ts";
import {
  routineUpdateSchema,
  movementsDataInputSchema,
} from "#lib/validation/schemas/routine.ts";
import {
  getRoutineById,
  updateRoutine,
  deleteRoutine,
  ForbiddenError,
} from "#lib/db/helpers/routines.ts";
import type { RequestEvent } from "./$types";

async function getAuthUser(event: RequestEvent) {
  if (event.locals.user) {
    return event.locals.user;
  }
  const { user } = await validateBearerToken(event);
  return user;
}

// GET /api/routines/[id] - Get single routine with movements (authenticated)
export async function GET(event: RequestEvent) {
  try {
    const user = await getAuthUser(event);
    requireAuth(user);

    const routine = await getRoutineById(event.params.id, user.id);

    if (!routine) {
      return json(
        { success: false, error: "Routine not found" },
        { status: 404 },
      );
    }

    return json({ success: true, routine });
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

// PATCH /api/routines/[id] - Update routine (authenticated)
export async function PATCH(event: RequestEvent) {
  try {
    const user = await getAuthUser(event);
    requireAuth(user);

    const body = await event.request.json();

    // Validate routine fields
    const routineParsed = routineUpdateSchema.safeParse(body);
    if (!routineParsed.success) {
      return json(formatZodError(routineParsed.error), { status: 400 });
    }

    // Validate movements if provided
    let movementsData;
    if (body.movementsData !== undefined) {
      const movementsParsed = movementsDataInputSchema.safeParse(
        body.movementsData,
      );
      if (!movementsParsed.success) {
        return json(formatZodError(movementsParsed.error), { status: 400 });
      }
      movementsData = movementsParsed.data;
    }

    await updateRoutine(
      event.params.id,
      routineParsed.data,
      movementsData,
      user.id,
    );

    const updated = await db.query.routines.findFirst({
      where: eq(routines.id, event.params.id),
      with: {
        movements: {
          with: { movement: true },
          orderBy: routineMovements.order,
        },
      },
    });

    return json({ success: true, routine: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "Unauthorized") {
      return json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof ForbiddenError) {
      return json({ success: false, error: err.message }, { status: 403 });
    }
    if (err instanceof Error && err.message.includes("already exists")) {
      return json({ success: false, error: err.message }, { status: 409 });
    }
    if (err instanceof Error && err.message.includes("not found")) {
      return json({ success: false, error: err.message }, { status: 404 });
    }
    return json(formatApiError(err), { status: 500 });
  }
}

// DELETE /api/routines/[id] - Delete routine (authenticated)
export async function DELETE(event: RequestEvent) {
  try {
    const user = await getAuthUser(event);
    requireAuth(user);

    await deleteRoutine(event.params.id, user.id);
    return json({ success: true, message: "Routine deleted" });
  } catch (err) {
    if (err instanceof Error && err.message === "Unauthorized") {
      return json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof ForbiddenError) {
      return json({ success: false, error: err.message }, { status: 403 });
    }
    if (err instanceof Error && err.message.includes("not found")) {
      return json({ success: false, error: err.message }, { status: 404 });
    }
    return json(formatApiError(err), { status: 500 });
  }
}
