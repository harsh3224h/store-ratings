import { type Request, type Response } from "express";
import { type AdminRequest } from "../middlewares/admin.middleware.ts";
import { db } from "../db/db.ts";
import { StoresTable, UsersTable } from "../models/index.ts";
import { eq } from "drizzle-orm";
import {
  type UserType,
  type StoreType,
  createStore as createNewStore,
  createUser as createNewUser,
  totalRatings as getTotalRatings,
  totalStores as getTotalStores,
  totalUsers as getTotalUsers,
  allStores as getAllStores,
  allUsers as getAllUsers,
} from "../db/actions.ts";
import { emitWarning } from "node:process";

export async function getInfo(req: AdminRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: "You are not Authenticated" });
  }

  if (!req.user.isAdmin) {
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
  if (!req.user) {
    return res.status(401).json({ error: "You are not Authenticated" });
  }

  if (!req.user.isAdmin) {
    return res.status(403).json({ error: "You are not Authorized" });
  }

  try {
    const { name, email, password, address, role } = req.body;

    // TODO: more validations can be implemented
    if (!name || !email || !password || !address || !role) {
      return res
        .status(400)
        .json({ title: "Bad Request", detail: "Missing required fields." });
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
    console.error("Error encountered while creating account via Admin");
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function createStore(req: AdminRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: "You are not Authenticated" });
  }

  if (!req.user.isAdmin) {
    return res.status(403).json({ error: "You are not Authorized" });
  }
  const { name, email, address, ownerEmail, featuredImage } = req.body;
  if (!ownerEmail || !name || !email || !address) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const [result] = await db
    .select({ userId: UsersTable.id })
    .from(UsersTable)
    .where(eq(UsersTable.email, ownerEmail));

  if (!result) {
    console.error(
      "Something bad happened while getting user id when creating store",
    );
    return res.status(500).json({ error: "Internal server error." });
  }

  const newStore: StoreType = {
    name,
    email,
    address,
    owner_id: result.userId,
    featuredImage: featuredImage ?? "",
  };

  return await createNewStore(newStore, res);
}

export async function countData(req: AdminRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: "You are not Authenticated" });
  }

  if (!req.user.isAdmin) {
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
    );
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function displayStores(req: AdminRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: "You are not Authenticated" });
  }

  if (!req.user.isAdmin) {
    return res.status(403).json({ error: "You are not Authorized" });
  }
  try {
    const data = await getAllStores();
    return res.status(200).json({ data });
  } catch (error) {
    console.error("Error encountered while displaying all stores.");
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function displayUsers(req: AdminRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: "You are not Authenticated" });
  }

  if (!req.user.isAdmin) {
    return res.status(403).json({ error: "You are not Authorized" });
  }
  try {
    const data = await getAllUsers();
    return res.status(200).json({ data });
  } catch (error) {
    console.error("Error encountered while displaying all users.");
    return res.status(500).json({ error: "Internal server error" });
  }
}
