import { type Response } from "express";
import { type AuthenticatedRequest } from "../middlewares/auth.middleware.ts";
import { db } from "../db/db.ts";
import { UsersTable } from "../models/users.models.ts";
import { eq, sql } from "drizzle-orm";
import { StoresTable } from "../models/stores.models.ts";
import { RatingsTable } from "../models/ratings.models.ts";

export async function getAverageRating(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    return res.status(401).json({ error: "You are not authenticated" });
  }

  if (req.user.role !== "storeOwner") {
    return res.status(403).json({ error: "You are not a store owner" });
  }

  try {
    // check store owner's store
    const [ownedStore] = await db
      .select({ id: StoresTable.id, name: StoresTable.name })
      .from(StoresTable)
      .where(eq(StoresTable.owner_id, req.user.userId));

    if (!ownedStore) {
      return res.status(200).json({
        data: { averageRating: 0, storeName: null, totalRatings: 0 },
      });
    }

    // calculating average rating and count
    const [result] = await db
      .select({
        averageRating: sql<number>`ROUND(COALESCE(AVG(${RatingsTable.rating}), 0)::numeric, 1)::float`,
        totalRatings: sql<number>`COUNT(${RatingsTable.id})::int`,
      })
      .from(RatingsTable)
      .where(eq(RatingsTable.store_id, ownedStore.id));

    return res.status(200).json({
      data: {
        averageRating: result?.averageRating ?? 0,
        totalRatings: result?.totalRatings ?? 0,
        storeName: ownedStore.name,
        storeId: ownedStore.id,
      },
    });
  } catch (error) {
    console.error(
      "Error while getting average store rating via store owner",
      error,
    );
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function ratedUsers(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: "You are not authenticated" });
  }

  if (req.user.role !== "storeOwner") {
    return res.status(403).json({ error: "You are not authorized" });
  }

  try {
    // check owner store
    const [ownedStore] = await db
      .select({ id: StoresTable.id })
      .from(StoresTable)
      .where(eq(StoresTable.owner_id, req.user.userId));

    if (!ownedStore) {
      return res.status(200).json({ data: [] });
    }

    // displaying all users who submitted rating for the store
    const users = await db
      .select({
        userId: UsersTable.id,
        name: UsersTable.name,
        email: UsersTable.email,
        address: UsersTable.address,
        rating: RatingsTable.rating,
        updatedAt: RatingsTable.updatedAt,
      })
      .from(RatingsTable)
      .innerJoin(UsersTable, eq(RatingsTable.user_id, UsersTable.id))
      .where(eq(RatingsTable.store_id, ownedStore.id));

    return res
      .status(200)
      .json({ message: "Data fetched successfully", data: users });
  } catch (error) {
    console.error(
      "Error while fetching all users who rated store via storeOwner",
      error,
    );
    return res.status(500).json({ error: "Internal server error" });
  }
}
