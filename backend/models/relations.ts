import { defineRelations } from "drizzle-orm";
import { UsersTable } from "./users.models.ts";
import { StoresTable } from "./stores.models.ts";
import { RatingsTable } from "./ratings.models.ts";

export const relations = defineRelations(
  { UsersTable, StoresTable, RatingsTable },
  (r) => ({
    UsersTable: {
      stores: r.many.StoresTable(),
      ratings: r.many.RatingsTable(),
    },
    StoresTable: {
      owner: r.one.UsersTable({
        from: [r.StoresTable.owner_id],
        to: [r.UsersTable.id],
      }),
      ratings: r.many.RatingsTable(),
    },
    RatingsTable: {
      user: r.one.UsersTable({
        from: [r.RatingsTable.user_id],
        to: [r.UsersTable.id],
      }),
      store: r.one.StoresTable({
        from: [r.RatingsTable.store_id],
        to: [r.StoresTable.id],
      }),
    },
  }),
);
