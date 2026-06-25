import { pgTable, text, timestamp, uuid, jsonb, pgEnum } from "drizzle-orm/pg-core";

export const statusEnum = pgEnum("status", ["Active", "Paused", "Finished"]);
export const requestStatusEnum = pgEnum("request_status", ["Pending", "Approved", "Rejected"]);

// NextAuth Tables
export const users = pgTable("user", {
  id: text("id").notNull().primaryKey(),
  name: text("name"),
  email: text("email").notNull(),
  password: text("password"),
  role: text("role").default("user"), // "admin" or "user"
  sector: text("sector"),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
});

export const accounts = pgTable("account", {
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  provider: text("provider").notNull(),
  providerAccountId: text("providerAccountId").notNull(),
  refresh_token: text("refresh_token"),
  access_token: text("access_token"),
  expires_at: uuid("expires_at"),
  token_type: text("token_type"),
  scope: text("scope"),
  id_token: text("id_token"),
  session_state: text("session_state"),
}, (account) => ({
  compoundKey: [account.provider, account.providerAccountId],
}));

export const sessions = pgTable("session", {
  sessionToken: text("sessionToken").notNull().primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable("verificationToken", {
  identifier: text("identifier").notNull(),
  token: text("token").notNull(),
  expires: timestamp("expires", { mode: "date" }).notNull(),
}, (vt) => ({
  compoundKey: [vt.identifier, vt.token],
}));

// InfoProtheus Tables
export const protheusTables = pgTable("protheus_tables", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  alias: text("alias").notNull(),
  description: text("description"),
  module: text("module"),
  fields: jsonb("fields").default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const protheusParameters = pgTable("protheus_parameters", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  description: text("description"),
  type: text("type"),
  defaultValue: text("default_value"),
  content: text("content"),
  module: text("module"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const protheusSources = pgTable("protheus_sources", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description"),
  type: text("type"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const protheusSolutions = pgTable("protheus_solutions", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description"),
  solution: text("solution"),
  imageBase64: text("image_base64"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const protheusTutorials = pgTable("protheus_tutorials", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description"),
  module: text("module").notNull(),
  pdfUrl: text("pdf_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const trainingRequests = pgTable("training_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  sector: text("sector").notNull(),
  requestText: text("request_text").notNull(),
  status: text("status").notNull().default("Pending"), // Pending, Approved, Rejected
  analystNote: text("analyst_note"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
