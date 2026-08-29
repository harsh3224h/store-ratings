import { check, integer, pgTable, uuid } from "drizzle-orm/pg-core";
import { id, createdAt, updatedAt } from "./schemaHelpers.ts";
import { UsersTable } from "./users.models.ts";
import { StoresTable } from "./stores.models.ts";
import { sql } from "drizzle-orm";

export const RatingsTable = pgTable(
  "ratings",
  {
    id,
    user_id: uuid()
      .notNull()
      .references(() => UsersTable.id, {
        onDelete: "cascade",
      })
      .unique(),
    store_id: uuid()
      .notNull()
      .references(() => StoresTable.id, {
        onDelete: "cascade",
      })
      .unique(),
    rating: integer().notNull(),
    createdAt,
    updatedAt,
  },
  (table) => [check("rating_range", sql`${table.rating} BETWEEN 1 AND 5`)],
);
