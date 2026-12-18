import { json } from "@sveltejs/kit";
import { db } from "#lib/db/index.ts";
import { routines, routineMovements } from "#lib/db/schema.ts";
import { desc, eq, or } from "drizzle-orm";
import { validateBearerToken, requireAuth } from "#lib/api/auth.ts";
import { formatZodError, formatApiError } from "#lib/api/errors.ts";
import { routineSchema } from "#lib/validation/schemas/routine.ts";
import { createRoutine } from "#lib/db/helpers/routines.ts";
import type { RequestEvent } from "./$types";

async function getAuthUser(event: RequestEvent) {
  if (event.locals.user) {
    return event.locals.user;
  }
  const { user } = await validateBearerToken(event);
  return user;
}

// GET /api/routines - List routines (built-in or user's own)
export async function GET(event: RequestEvent) {
  try {
    const user = await getAuthUser(event);
    requireAuth(user);

    const allRoutines = await db
      .select()
      .from(routines)
      .where(or(eq(routines.isCustom, false), eq(routines.userId, user.id)))
      .orderBy(desc(routines.createdAt));

    const routinesWithCounts = await Promise.all(
      allRoutines.map(async (routine) => {
        const movementsData = await db
          .select()
          .from(routineMovements)
          .where(eq(routineMovements.routineId, routine.id));

        return {
          ...routine,
          movementsCount: movementsData.length,
        };
      }),
    );

    return json({ success: true, routines: routinesWithCounts });
  } catch (err) {
    if (err instanceof Error && err.message === "Unauthorized") {
      return json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    return json(formatApiError(err), { status: 500 });
  }
}

// POST /api/routines - Create routine (authenticated)
export async function POST(event: RequestEvent) {
  try {
    const user = await getAuthUser(event);
    requireAuth(user);

    const body = await event.request.json();

    const parsed = routineSchema.safeParse(body);
    if (!parsed.success) {
      return json(formatZodError(parsed.error), { status: 400 });
    }

    const routineId = await createRoutine(parsed.data, user.id);
    const routine = await db.query.routines.findFirst({
      where: eq(routines.id, routineId),
      with: {
        movements: {
          with: { movement: true },
          orderBy: routineMovements.order,
        },
      },
    });

    return json({ success: true, routine }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "Unauthorized") {
      return json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message.includes("already exists")) {
      return json({ success: false, error: err.message }, { status: 409 });
    }
    return json(formatApiError(err), { status: 500 });
  }
}
