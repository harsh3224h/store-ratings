import { timestamp, uuid } from "drizzle-orm/pg-core";

export const id = uuid().primaryKey().defaultRandom();
export const createdAt = timestamp("created_at").defaultNow();
export const updatedAt = timestamp("updated_at")
  .defaultNow()
  .$onUpdate(() => new Date())
  .notNull();
