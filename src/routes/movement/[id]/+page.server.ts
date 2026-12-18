import { db } from "#lib/db/index.ts";
import { movements } from "#lib/db/schema.ts";
import { eq } from "drizzle-orm";
import type { PageData } from "./$types";
import { error } from "@sveltejs/kit";

export async function load({
  params,
  locals,
}: {
  params: { id: string };
  locals: App.Locals;
}) {
  const movement = await db.query.movements.findFirst({
    where: eq(movements.id, params.id),
  });

  if (!movement) {
    throw error(404, "Movement not found");
  }

  if (movement.isCustom && (!locals.user || movement.userId !== locals.user.id)) {
    throw error(404, "Movement not found");
  }

  return {
    movement,
    user: locals.user,
  };
}
