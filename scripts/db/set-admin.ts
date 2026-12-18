#!/usr/bin/env node
/**
 * Idempotent CLI script to promote or demote a user's role in SQLite.
 * Uses better-sqlite3 directly (no $lib/* imports) so it runs cleanly inside
 * both local dev and the production Docker container.
 *
 * Usage:
 *   npx tsx scripts/db/set-admin.ts <email> [admin|user]
 */
import Database from "better-sqlite3";
import { config } from "dotenv";

config();

const email = process.argv[2]?.trim().toLowerCase();
const role = (process.argv[3]?.trim() || "admin") as "admin" | "user";

if (!email || (role !== "admin" && role !== "user")) {
  console.error("Usage: npx tsx scripts/db/set-admin.ts <email> [admin|user]");
  process.exit(1);
}

const dbPath = process.env.DATABASE_URL || "./local.db";
const sqlite = new Database(dbPath);
sqlite.pragma("journal_mode = WAL");

const existing = sqlite
  .prepare("SELECT id, email, role FROM user WHERE lower(email) = ?")
  .get(email) as { id: string; email: string; role: string } | undefined;

if (!existing) {
  console.error(`User not found for email: ${email} (DB: ${dbPath})`);
  process.exit(1);
}

if (existing.role === role) {
  console.log(`No change: ${existing.email} already has role "${role}".`);
  process.exit(0);
}

sqlite
  .prepare("UPDATE user SET role = ?, updated_at = ? WHERE id = ?")
  .run(role, Date.now(), existing.id);

console.log(`Updated ${existing.email} (${existing.id}): ${existing.role} -> ${role}`);
