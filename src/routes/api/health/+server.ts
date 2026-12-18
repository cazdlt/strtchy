import { json } from "@sveltejs/kit";
import { sql } from "drizzle-orm";
import { db } from "#lib/db/index.ts";
import { logger } from "#lib/server/logger.ts";
import type { RequestHandler } from "./$types";

function toMb(bytes: number): number {
  return Math.round((bytes / 1024 / 1024) * 10) / 10;
}

export const GET: RequestHandler = async ({ locals }) => {
  const timestamp = new Date().toISOString();
  const dbStart = performance.now();

  try {
    db.get(sql`SELECT 1`);
    const dbLatencyMs = Math.round((performance.now() - dbStart) * 100) / 100;
    const mem = process.memoryUsage();

    return json({
      status: "ok",
      db: "connected",
      dbLatencyMs,
      uptimeSeconds: Math.floor(process.uptime()),
      memoryMb: {
        rss: toMb(mem.rss),
        heapUsed: toMb(mem.heapUsed),
      },
      timestamp,
    });
  } catch (error) {
    logger.error("healthcheck_failed", error, { requestId: locals.requestId });
    return json(
      {
        status: "error",
        db: "disconnected",
        timestamp,
      },
      { status: 503 },
    );
  }
};
