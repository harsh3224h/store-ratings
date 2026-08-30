import { type Response } from "express";
import { type AdminRequest } from "../middlewares/admin.middleware.ts";
import { db } from "../db/db.ts";
import { RatingsTable, StoresTable, UsersTable } from "../models/index.ts";
import { eq, sql } from "drizzle-orm";
import {
  type UserType,
  type StoreType,
  createStore as createNewStore,
  createUser as createNewUser,
  totalRatings as getTotalRatings,
  totalStores as getTotalStores,
  totalUsers as getTotalUsers,
} from "../db/actions.ts";
import {
  validateAddress,
  validateEmail,
  validateName,
  validateUserData,
} from "../utils/validation.ts";

export async function getInfo(req: AdminRequest, res: Response) {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ error: "You are not Authorized" });
  }

  const [adminUser] = await db
    .select({
      email: UsersTable.email,
      name: UsersTable.name,
      address: UsersTable.address,
    })
    .from(UsersTable)
    .where(eq(UsersTable.id, req.user.userId))
    .limit(1);

  return res.status(200).json(adminUser);
}

export async function createUser(req: AdminRequest, res: Response) {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ error: "You are not Authorized" });
  }

  try {
    const { name, email, password, address, role } = req.body;

    const validationError = validateUserData({ name, email, password, address });
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    if (!role || !["normalUser", "storeOwner", "adminUser"].includes(role)) {
      return res.status(400).json({ error: "Invalid user role specified" });
    }

    const user: UserType = {
      name,
      email,
      password,
      address,
      role,
    };
    return await createNewUser(user, res);
  } catch (error) {
    console.error("Error encountered while creating account via Admin", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function createStore(req: AdminRequest, res: Response) {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ error: "You are not Authorized" });
  }

  const { name, email, address, ownerEmail, featuredImage } = req.body;

  const nameErr = validateName(name);
  if (nameErr) return res.status(400).json({ error: nameErr });

  const emailErr = validateEmail(email);
  if (emailErr) return res.status(400).json({ error: emailErr });

  const addrErr = validateAddress(address);
  if (addrErr) return res.status(400).json({ error: addrErr });

  if (!ownerEmail) {
    return res.status(400).json({ error: "Owner email is required" });
  }

  const [owner] = await db
    .select({ userId: UsersTable.id, role: UsersTable.role })
    .from(UsersTable)
    .where(eq(UsersTable.email, ownerEmail));

  if (!owner) {
    return res.status(404).json({
      error: `No user found with email ${ownerEmail}. Create the store owner user account first.`,
    });
  }

  // Ensure owner role is storeOwner
  if (owner.role !== "storeOwner") {
    await db
      .update(UsersTable)
      .set({ role: "storeOwner" })
      .where(eq(UsersTable.id, owner.userId));
  }

  const newStore: StoreType = {
    name,
    email,
    address,
    owner_id: owner.userId,
    featuredImage: featuredImage ?? "",
  };

  return await createNewStore(newStore, res);
}

export async function countData(req: AdminRequest, res: Response) {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ error: "You are not Authorized" });
  }

  try {
    const totalUsers = await getTotalUsers();
    const totalStores = await getTotalStores();
    const totalRatings = await getTotalRatings();

    return res.status(200).json({
      message: "Data fetched successfully",
      data: {
        users: totalUsers,
        stores: totalStores,
        ratings: totalRatings,
      },
    });
  } catch (error) {
    console.error(
      "Error encountered while getting count of all users, stores and ratings.",
      error,
    );
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function displayStores(req: AdminRequest, res: Response) {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ error: "You are not Authorized" });
  }

  try {
    const data = await db
      .select({
        id: StoresTable.id,
        name: StoresTable.name,
        email: StoresTable.email,
        address: StoresTable.address,
        ownerId: StoresTable.owner_id,
        ownerName: UsersTable.name,
        ownerEmail: UsersTable.email,
        rating: sql<number>`ROUND(COALESCE(AVG(${RatingsTable.rating}), 0)::numeric, 1)::float`,
      })
      .from(StoresTable)
      .leftJoin(UsersTable, eq(StoresTable.owner_id, UsersTable.id))
      .leftJoin(RatingsTable, eq(RatingsTable.store_id, StoresTable.id))
      .groupBy(
        StoresTable.id,
        StoresTable.name,
        StoresTable.email,
        StoresTable.address,
        StoresTable.owner_id,
        UsersTable.name,
        UsersTable.email,
      );

    return res.status(200).json({ data });
  } catch (error) {
    console.error("Error encountered while displaying all stores.", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function displayUsers(req: AdminRequest, res: Response) {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ error: "You are not Authorized" });
  }

  try {
    const result = await db.execute(sql`
      SELECT 
        u.id, 
        u.name, 
        u.email, 
        u.address, 
        u.role,
        CASE
          WHEN u.role = 'storeOwner'
          THEN (
            SELECT ROUND(COALESCE(AVG(r.rating), 0)::numeric, 1)::float
            FROM stores s
            LEFT JOIN ratings r ON r.store_id = s.id
            WHERE s.owner_id = u.id
          )
          ELSE NULL
        END AS rating
      FROM users u
    `);

    return res.status(200).json({ data: result.rows });
  } catch (error) {
    console.error("Error encountered while displaying all users.", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
