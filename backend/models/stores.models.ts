import { pgTable, text, uuid, varchar } from "drizzle-orm/pg-core";
import { id, createdAt, updatedAt } from "./schemaHelpers.ts";
import { UsersTable } from "./users.models.ts";

export const StoresTable = pgTable("stores", {
  id,
  name: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 255 }).notNull(),
  address: varchar({ length: 500 }).notNull(),
  featuredImage: text(),
  owner_id: uuid()
    .notNull()
    .references(() => UsersTable.id, { onDelete: "cascade" }),
  createdAt,
  updatedAt,
});
