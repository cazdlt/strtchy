import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";

// BetterAuth tables
export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" })
    .notNull()
    .default(false),
  name: text("name"),
  username: text("username"),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  passwordHash: text("password_hash"),
  preferences: text("preferences", { mode: "json" }).$type<{
    autoAdvance?: boolean;
    audioEnabled?: boolean;
    voiceEnabled?: boolean;
    keepAwake?: boolean;
  }>(),
  // API Key fields
  apiKeyHash: text("api_key_hash").unique(),
  apiKeyPrefix: text("api_key_prefix"),
  apiKeyCreatedAt: integer("api_key_created_at", { mode: "timestamp" }),
  apiKeyLastUsedAt: integer("api_key_last_used_at", { mode: "timestamp" }),
  // BetterAuth admin plugin fields
  role: text("role").notNull().default("user"),
  banned: integer("banned", { mode: "boolean" }).notNull().default(false),
  banReason: text("ban_reason"),
  banExpires: integer("ban_expires", { mode: "timestamp" }),
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .references(() => user.id, { onDelete: "cascade" })
    .notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  token: text("token").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  impersonatedBy: text("impersonated_by"),
});

export const account = sqliteTable(
  "account",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .references(() => user.id, { onDelete: "cascade" })
      .notNull(),
    providerId: text("provider_id").notNull(),
    accountId: text("account_id").notNull(),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: integer("access_token_expires_at", {
      mode: "timestamp",
    }),
    refreshTokenExpiresAt: integer("refresh_token_expires_at", {
      mode: "timestamp",
    }),
    scope: text("scope"),
    password: text("password"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = sqliteTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

// Legacy exports for compatibility (will be removed)
export const users = user;
export const sessions = session;
export const accounts = account;
export const verifications = verification;

export const movements = sqliteTable("movements", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  type: text("type", {
    enum: ["timed", "reps", "weighted", "resistance_band"],
  }).notNull(),
  illustrationPath: text("illustration_path"),
  isCustom: integer("is_custom", { mode: "boolean" }).notNull().default(false),
  userId: text("user_id").references(() => user.id),
  weightUnit: text("weight_unit", { enum: ["lbs", "kg", "bodyweight"] }),
  isBilateral: integer("is_bilateral", { mode: "boolean" })
    .notNull()
    .default(false),
  switchSidesDuration: integer("switch_sides_duration").notNull().default(5),
  timePerRep: integer("time_per_rep"), // seconds per rep for auto-advance (null for timed exercises)
  equipment: text("equipment", { mode: "json" }).$type<string[]>(),
  metadata: text("metadata", { mode: "json" }).$type<{
    defaultTarget?: {
      type: "time" | "reps";
      value: number;
      unit?: string;
    };
    suggestedTags?: string[];
  }>(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const routines = sqliteTable("routines", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  userId: text("user_id").references(() => user.id),
  restBetweenMovements: integer("rest_between_movements").notNull().default(30),
  restBetweenSets: integer("rest_between_sets").notNull().default(15),
  autoAdvance: integer("auto_advance", { mode: "boolean" })
    .notNull()
    .default(true),
  audioEnabled: integer("audio_enabled", { mode: "boolean" })
    .notNull()
    .default(true),
  keepAwake: integer("keep_awake", { mode: "boolean" }).notNull().default(true),
  isCustom: integer("is_custom", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const routineMovements = sqliteTable("routine_movements", {
  id: text("id").primaryKey(),
  routineId: text("routine_id")
    .references(() => routines.id, { onDelete: "cascade" })
    .notNull(),
  movementId: text("movement_id")
    .references(() => movements.id)
    .notNull(),
  order: integer("order").notNull(),
  target: text("target", { mode: "json" })
    .$type<{
      type: "time" | "reps";
      value: number;
      unit?: string;
      customTag?: string;
    }>()
    .notNull(),
  sets: integer("sets").notNull().default(1),
  isBilateral: integer("is_bilateral", { mode: "boolean" })
    .notNull()
    .default(false),
  switchSidesDuration: integer("switch_sides_duration").notNull().default(5),
  weight: integer("weight"), // default weight for weighted/resistance exercises
  weightUnit: text("weight_unit", { enum: ["lbs", "kg", "bodyweight"] }),
  notes: text("notes"),
});

export const practiceLogs = sqliteTable(
  "practice_logs",
  {
    id: text("id").primaryKey(),
    routineId: text("routine_id")
      .references(() => routines.id)
      .notNull(),
    userId: text("user_id").references(() => users.id),
    guestId: text("guest_id"),
    startedAt: integer("started_at", { mode: "timestamp" }).notNull(),
    completedAt: integer("completed_at", { mode: "timestamp" }),
    duration: integer("duration"), // in seconds
    notes: text("notes"),
  },
  (table) => [
    index("idx_practice_logs_user_started").on(table.userId, table.startedAt),
  ],
);

export const practiceData = sqliteTable(
  "practice_data",
  {
    id: text("id").primaryKey(),
    practiceLogId: text("practice_log_id")
      .references(() => practiceLogs.id, { onDelete: "cascade" })
      .notNull(),
    // Snapshot of movement metadata at practice time (self-contained historical record)
    movementId: text("movement_id").notNull(),
    movementName: text("movement_name").notNull(),
    movementType: text("movement_type", {
      enum: ["timed", "reps", "weighted", "resistance_band"],
    }).notNull(),
    targetType: text("target_type", { enum: ["time", "reps"] }).notNull(),
    targetValue: integer("target_value").notNull(),
    order: integer("order").notNull(),
    setNumber: integer("set_number").notNull(),
    side: text("side", { enum: ["left", "right"] }),
    value: integer("value").notNull(),
    weight: integer("weight"),
    weightUnit: text("weight_unit", { enum: ["lbs", "kg", "bodyweight"] }),
    customMeasurement: text("custom_measurement"),
    rating: integer("rating"),
    status: text("status", { enum: ["completed", "skipped"] })
      .notNull()
      .default("completed"),
    completedAt: integer("completed_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    index("idx_practice_data_log_status").on(table.practiceLogId, table.status),
  ],
);

export const feedback = sqliteTable("feedback", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
  guestId: text("guest_id"),
  email: text("email"),
  category: text("category", {
    enum: ["bug", "idea", "friction", "other"],
  })
    .notNull()
    .default("other"),
  message: text("message").notNull(),
  pageUrl: text("page_url"),
  userAgent: text("user_agent"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

// Relations
export const userRelations = relations(user, ({ many }) => ({
  movements: many(movements),
  routines: many(routines),
  practiceLogs: many(practiceLogs),
  sessions: many(session),
}));

export const movementsRelations = relations(movements, ({ one, many }) => ({
  user: one(user, {
    fields: [movements.userId],
    references: [user.id],
  }),
  routineMovements: many(routineMovements),
}));

export const routinesRelations = relations(routines, ({ one, many }) => ({
  user: one(user, {
    fields: [routines.userId],
    references: [user.id],
  }),
  movements: many(routineMovements),
  practiceLogs: many(practiceLogs),
}));

export const routineMovementsRelations = relations(
  routineMovements,
  ({ one }) => ({
    routine: one(routines, {
      fields: [routineMovements.routineId],
      references: [routines.id],
    }),
    movement: one(movements, {
      fields: [routineMovements.movementId],
      references: [movements.id],
    }),
  }),
);

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const practiceLogsRelations = relations(
  practiceLogs,
  ({ one, many }) => ({
    routine: one(routines, {
      fields: [practiceLogs.routineId],
      references: [routines.id],
    }),
    user: one(user, {
      fields: [practiceLogs.userId],
      references: [user.id],
    }),
    practiceData: many(practiceData),
  }),
);

export const practiceDataRelations = relations(practiceData, ({ one }) => ({
  practiceLog: one(practiceLogs, {
    fields: [practiceData.practiceLogId],
    references: [practiceLogs.id],
  }),
}));
