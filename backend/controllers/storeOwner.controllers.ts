import { type Response } from "express";
import { type AuthenticatedRequest } from "../middlewares/auth.middleware.ts";
import { db } from "../db/db.ts";
import { UsersTable } from "../models/users.models.ts";
import { avg, eq } from "drizzle-orm";
import { StoresTable } from "../models/stores.models.ts";
import { RatingsTable } from "../models/ratings.models.ts";

export async function getAverageRating(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    return res.status(400).json({ error: "You are not authenticated" });
  }

  if (req.user.role !== "storeOwner") {
    return res.status(400).json({ error: "You are not a store owner" });
  }

  try {
    // checking if user store owner exists and has any stores
    const [existingOwner] = await db
      .select({
        role: UsersTable.role,
      })
      .from(UsersTable)
      .where(eq(UsersTable.id, req.user.userId))
      .limit(1);

    // checking if user exists in DB
    if (!existingOwner) {
      return res.status(400).json({ error: "Store owner not found in DB" });
    }
    // checking if user is actually a store owner in DB
    if (existingOwner.role != "storeOwner") {
      return res
        .status(400)
        .json({ error: "User is not a store owner as per DB" });
    }

    // checking if user owns any store
    const [ownedStore] = await db
      .select({ id: StoresTable.id })
      .from(StoresTable)
      .where(eq(StoresTable.owner_id, req.user.userId));

    if (!ownedStore) {
      return res.status(400).json({ error: "user don't owns any store" });
    }

    // calculating average rating
    const [result] = await db
      .select({
        averageRating: avg(RatingsTable.rating),
      })
      .from(RatingsTable)
      .where(eq(RatingsTable.store_id, ownedStore.id));

    return res
      .status(200)
      .json({ data: { averageRating: result.averageRating } });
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
    return res.status(400).json({ error: "You are not authenticated" });
  }

  if (req.user.role != "storeOwner") {
    return res.status(401).json({ error: "You are not authorized" });
  }

  try {
    // checking if user store owner exists and has any stores
    const [existingOwner] = await db
      .select({
        role: UsersTable.role,
      })
      .from(UsersTable)
      .where(eq(UsersTable.id, req.user.userId))
      .limit(1);

    // checking if user exists in DB
    if (!existingOwner) {
      return res.status(400).json({ error: "Store owner not found in DB" });
    }
    // checking if user is actually a store owner in DB
    if (existingOwner.role != "storeOwner") {
      return res
        .status(400)
        .json({ error: "User is not a store owner as per DB" });
    }

    // checking if user owns any store
    const [ownedStore] = await db
      .select({ id: StoresTable.id })
      .from(StoresTable)
      .where(eq(StoresTable.owner_id, req.user.userId));

    if (!ownedStore) {
      return res.status(400).json({ error: "user don't owns any store" });
    }

    // displaying all users who has submitted rating for the store

    const users = await db
      .select({
        userId: UsersTable.id,
        name: UsersTable.name,
        email: UsersTable.email,
        rating: RatingsTable.rating,
      })
      .from(RatingsTable)
      .innerJoin(UsersTable, eq(RatingsTable.user_id, UsersTable.id))
      .where(eq(RatingsTable.store_id, ownedStore.id));

    return res
      .status(200)
      .json({ message: "Data fetched successfully", data: users });
  } catch (error) {
    console.error(
      "Error while fetching all users who has rated for store via storeOwner",
      error,
    );
    return res.status(500).json({ error: "Internal server error" });
  }
}
