import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";
import Database from "better-sqlite3";
import { getAuthTables } from "better-auth/db";
import { admin } from "better-auth/plugins";
import { getTableColumns } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "../src/lib/db/schema";

test("Drizzle schema includes all BetterAuth required tables and fields", () => {
  const authTables = getAuthTables({
    plugins: [
      admin({
        defaultRole: "user",
        adminRoles: ["admin"],
      }),
    ],
    user: {
      additionalFields: {
        username: {
          type: "string",
          required: false,
        },
      },
    },
  });

  const drizzleTables = {
    user: schema.user,
    session: schema.session,
    account: schema.account,
    verification: schema.verification,
  } as const;

  for (const [tableName, tableDef] of Object.entries(authTables)) {
    const drizzleTable =
      drizzleTables[tableName as keyof typeof drizzleTables];
    assert.ok(drizzleTable, `Missing Drizzle table for "${tableName}"`);

    const columns = getTableColumns(drizzleTable);
    for (const fieldName of Object.keys(tableDef.fields)) {
      assert.ok(
        fieldName in columns,
        `Missing field "${fieldName}" on Drizzle table "${tableName}"`,
      );
    }
  }
});

test("0007 migration upgrades verification + account tables cleanly", () => {
  const sqlite = new Database(":memory:");
  sqlite.exec(`
    CREATE TABLE user (
      id text PRIMARY KEY NOT NULL,
      email text NOT NULL UNIQUE,
      email_verified integer DEFAULT false NOT NULL,
      name text,
      role text DEFAULT 'user' NOT NULL,
      banned integer DEFAULT 0 NOT NULL,
      created_at integer NOT NULL,
      updated_at integer NOT NULL
    );
    CREATE TABLE account (
      id text PRIMARY KEY NOT NULL,
      user_id text NOT NULL REFERENCES user(id) ON DELETE cascade,
      provider_id text NOT NULL,
      account_id text NOT NULL,
      access_token text,
      refresh_token text,
      id_token text,
      expires_at integer,
      password text,
      created_at integer NOT NULL,
      updated_at integer NOT NULL
    );
    CREATE TABLE verification (
      id text PRIMARY KEY NOT NULL,
      user_id text NOT NULL REFERENCES user(id) ON DELETE cascade,
      code text NOT NULL,
      expires_at integer NOT NULL,
      created_at integer NOT NULL
    );
  `);

  const sqlPath = join(
    process.cwd(),
    "drizzle",
    "0007_cuddly_silver_sable.sql",
  );
  const statements = readFileSync(sqlPath, "utf-8")
    .split("--> statement-breakpoint")
    .map((s) => s.trim())
    .filter(Boolean);

  for (const statement of statements) {
    sqlite.exec(statement);
  }

  const db = drizzle(sqlite, { schema });
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 60_000);

  db.insert(schema.verification)
    .values({
      id: "ver_test_1",
      identifier: "oauth_state_123",
      value: JSON.stringify({ callbackURL: "/" }),
      expiresAt,
      createdAt: now,
      updatedAt: now,
    })
    .run();

  const verRow = db.select().from(schema.verification).get();
  assert.equal(verRow?.identifier, "oauth_state_123");

  sqlite.exec(`
    INSERT INTO user (id, email, email_verified, name, role, banned, created_at, updated_at)
    VALUES ('usr_test_1', 'oauth-test@example.com', 1, 'OAuth Test', 'user', 0, ${Math.floor(now.getTime() / 1000)}, ${Math.floor(now.getTime() / 1000)});
  `);

  db.insert(schema.account)
    .values({
      id: "acc_test_1",
      userId: "usr_test_1",
      providerId: "google",
      accountId: "google_123",
      accessToken: "tok",
      accessTokenExpiresAt: expiresAt,
      scope: "openid email profile",
      createdAt: now,
      updatedAt: now,
    })
    .run();

  const accRow = db.select().from(schema.account).get();
  assert.equal(accRow?.providerId, "google");
  assert.equal(accRow?.scope, "openid email profile");

  sqlite.close();
});
