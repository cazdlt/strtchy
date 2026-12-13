import { db } from "../db";
import * as schema from "../db/schema";
import type { movements, routines, routineMovements } from "../db/schema";
import { and, eq, inArray } from "drizzle-orm";
import { readdirSync } from "fs";
import { join } from "path";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import {
  generateMovementId,
  generateRoutineId,
  generateRoutineMovementId,
} from "../utils/id";
import { resolveCanonicalMovementName } from "../art/aliases";
import { LEGACY_ROUTINE_NAMES, RETIRED_ROUTINE_MERGES } from "../i18n/catalog.es";
import seedData from "./data.json";
import artManifest from "../art/manifest.json";

const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET || "dev-secret-change-in-production",
  database: drizzleAdapter(db, {
    schema,
    provider: "sqlite",
  }),
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      username: {
        type: "string",
        required: false,
      },
    },
  },
});

const assetsPath = join(process.cwd(), "static/assets/movements");
const files = readdirSync(assetsPath).filter((f) =>
  /\.(svg|jpg|jpeg|png|webp)$/i.test(f),
);

const svgMap: Record<string, string> = {};
for (const file of files) {
  const fileName = file.split(".")[0];
  const camelCase = fileName.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  svgMap[camelCase] = `/assets/movements/${file}`;
}

interface SeedMovement {
  name: string;
  description: string;
  type: string;
  illustrationKey: string;
  equipment?: string[];
  defaultTarget?: { type: string; value: number; unit?: string };
  isBilateral?: boolean;
  switchSidesDuration?: number;
  weightUnit?: string;
  timePerRep?: number;
}

interface SeedRoutine {
  name: string;
  description: string;
  restBetweenMovements: number;
  restBetweenSets: number;
  autoAdvance: boolean;
  audioEnabled: boolean;
  keepAwake: boolean;
}

interface SeedRoutineMovement {
  routineName: string;
  movementName: string;
  order: number;
  target: { type: string; value: number; unit?: string };
  sets: number;
  isBilateral?: boolean;
  switchSidesDuration?: number;
  restBetweenSets?: number;
  notes?: string;
  weight?: number;
  weightUnit?: string;
}

export async function seedDatabase() {
  try {
    console.log("Starting database seed...");

    if (process.env.NODE_ENV !== "production") {
      const testEmail = "test@example.com";
      const testPassword = "test1234";
      const existingUser = await db.query.user.findFirst({
        where: (user, { eq }) => eq(user.email, testEmail),
      });
      if (!existingUser) {
        await auth.api.signUpEmail({
          body: {
            email: testEmail,
            password: testPassword,
            name: "Test User",
            username: "testuser",
          },
        });
        console.log("✓ Created test user (test@example.com / test1234)");
      } else {
        console.log("✓ Test user already exists");
      }
    } else {
      console.log("✓ Skipping test user in production");
    }

    const existingBuiltInMovements = await db.query.movements.findMany({
      where: (m, { eq: eqCol }) => eqCol(m.isCustom, false),
    });
    const existingMovementByCanonical = new Map<
      string,
      (typeof existingBuiltInMovements)[number]
    >();
    for (const em of existingBuiltInMovements) {
      const canonical = resolveCanonicalMovementName({
        id: em.id,
        name: em.name,
        isCustom: false,
      });
      if (canonical) {
        existingMovementByCanonical.set(canonical, em);
      }
    }

    const movementIdMap = new Map<string, string>();
    for (const m of seedData.movements as SeedMovement[]) {
      const existing = existingMovementByCanonical.get(m.name);
      const id = existing?.id ?? generateMovementId(m.name);
      const illustrationPath =
        (artManifest.movements as Record<string, { icon: string }>)[m.name]
          ?.icon ??
        (svgMap[m.illustrationKey as keyof typeof svgMap] || null);
      const timePerRep = m.timePerRep ?? (m.type !== "timed" ? 3 : null);
      const metadata = {
        defaultTarget: m.defaultTarget as {
          type: "time" | "reps";
          value: number;
          unit?: string;
        },
      };

      if (existing) {
        await db
          .update(schema.movements)
          .set({
            name: m.name,
            description: m.description,
            type: m.type as "timed" | "reps" | "weighted" | "resistance_band",
            illustrationPath,
            weightUnit: m.weightUnit as "lbs" | "kg" | "bodyweight" | undefined,
            isBilateral: m.isBilateral ?? false,
            switchSidesDuration: m.switchSidesDuration ?? 5,
            timePerRep,
            equipment: m.equipment ?? null,
            metadata,
          })
          .where(eq(schema.movements.id, existing.id));
      } else {
        const movement: typeof movements.$inferInsert = {
          id,
          name: m.name,
          description: m.description,
          type: m.type as "timed" | "reps" | "weighted" | "resistance_band",
          // 3D render (spikes/3d-figures/export-app.mjs), else a legacy SVG.
          illustrationPath,
          isCustom: false,
          weightUnit: m.weightUnit as "lbs" | "kg" | "bodyweight" | undefined,
          isBilateral: m.isBilateral ?? false,
          switchSidesDuration: m.switchSidesDuration ?? 5,
          timePerRep,
          equipment: m.equipment ?? null,
          metadata,
          createdAt: new Date(),
        };
        await db.insert(schema.movements).values(movement).onConflictDoNothing();
      }
      movementIdMap.set(m.name, id);
    }
    console.log(`✓ Synced ${seedData.movements.length} built-in movements`);

    const canonicalToLegacyRoutineName = new Map<string, string>();
    for (const [legacy, canonical] of Object.entries(LEGACY_ROUTINE_NAMES)) {
      canonicalToLegacyRoutineName.set(canonical, legacy);
    }

    const existingBuiltInRoutines = await db.query.routines.findMany({
      where: (r, { eq: eqCol }) => eqCol(r.isCustom, false),
    });
    const existingRoutineById = new Map(
      existingBuiltInRoutines.map((r) => [r.id, r]),
    );

    const routineIdMap = new Map<string, string>();
    for (const r of seedData.routines as SeedRoutine[]) {
      const canonicalId = generateRoutineId(r.name);
      const legacyName = canonicalToLegacyRoutineName.get(r.name);
      const legacyId = legacyName ? generateRoutineId(legacyName) : null;
      const existing =
        existingRoutineById.get(canonicalId) ??
        (legacyId ? existingRoutineById.get(legacyId) : undefined);

      const id = existing?.id ?? canonicalId;

      if (existing) {
        await db
          .update(schema.routines)
          .set({
            name: r.name,
            description: r.description,
            restBetweenMovements: r.restBetweenMovements,
            restBetweenSets: r.restBetweenSets,
            autoAdvance: r.autoAdvance,
            audioEnabled: r.audioEnabled,
            keepAwake: r.keepAwake,
          })
          .where(eq(schema.routines.id, existing.id));
      } else {
        const routine: typeof routines.$inferInsert = {
          id,
          name: r.name,
          description: r.description,
          restBetweenMovements: r.restBetweenMovements,
          restBetweenSets: r.restBetweenSets,
          autoAdvance: r.autoAdvance,
          audioEnabled: r.audioEnabled,
          keepAwake: r.keepAwake,
          isCustom: false,
          createdAt: new Date(),
        };
        await db.insert(schema.routines).values(routine).onConflictDoNothing();
      }
      routineIdMap.set(r.name, id);
    }
    console.log(`✓ Synced ${seedData.routines.length} built-in routines`);

    const syncedRoutineIds = Array.from(routineIdMap.values());
    if (syncedRoutineIds.length > 0) {
      await db
        .delete(schema.routineMovements)
        .where(inArray(schema.routineMovements.routineId, syncedRoutineIds));
    }

    for (const rm of seedData.routineMovements as SeedRoutineMovement[]) {
      const movementId = movementIdMap.get(rm.movementName);
      const routineId = routineIdMap.get(rm.routineName);
      if (movementId && routineId) {
        const movement = seedData.movements.find(
          (m: any) => m.name === rm.movementName,
        );
        const routine = seedData.routines.find(
          (r: any) => r.name === rm.routineName,
        );
        const id = generateRoutineMovementId(
          routine?.name || "unknown",
          movement?.name || "unknown",
          rm.order,
        );
        const routineMovement: typeof routineMovements.$inferInsert = {
          id,
          routineId,
          movementId,
          order: rm.order,
          target: rm.target as {
            type: "time" | "reps";
            value: number;
            unit?: string;
          },
          sets: rm.sets,
          isBilateral:
            rm.isBilateral ?? (movement as SeedMovement)?.isBilateral ?? false,
          switchSidesDuration:
            rm.switchSidesDuration ??
            (movement as SeedMovement)?.switchSidesDuration ??
            5,
          notes: rm.notes,
          weight: rm.weight,
          weightUnit: rm.weightUnit as "lbs" | "kg" | "bodyweight" | undefined,
        };
        await db
          .insert(schema.routineMovements)
          .values(routineMovement)
          .onConflictDoNothing();
      }
    }
    console.log("✓ Synced built-in routine movements");

    for (const [oldName, targetName] of Object.entries(RETIRED_ROUTINE_MERGES)) {
      const oldId = generateRoutineId(oldName);
      const targetId = routineIdMap.get(targetName);
      if (targetId && existingRoutineById.has(oldId)) {
        await db
          .update(schema.practiceLogs)
          .set({ routineId: targetId })
          .where(eq(schema.practiceLogs.routineId, oldId));
        await db
          .delete(schema.routines)
          .where(
            and(eq(schema.routines.id, oldId), eq(schema.routines.isCustom, false)),
          );
        console.log(`✓ Merged retired routine ${oldId} -> ${targetId}`);
      }
    }

    console.log("Database seed completed successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}
