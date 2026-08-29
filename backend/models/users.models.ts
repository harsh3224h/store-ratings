import { pgEnum, pgTable, text, varchar } from "drizzle-orm/pg-core";
import { id, createdAt, updatedAt } from "./schemaHelpers.ts";

export const user_roles = ["normalUser", "storeOwner", "adminUser"] as const;
export type UserRoles = (typeof user_roles)[number];
export const user_roles_enum = pgEnum("user_roles", user_roles);

export const UsersTable = pgTable("users", {
  id,
  name: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  address: varchar({ length: 500 }).notNull(),
  password: text().notNull(),
  role: user_roles_enum("role").notNull().default("normalUser"),
  createdAt,
  updatedAt,
});
