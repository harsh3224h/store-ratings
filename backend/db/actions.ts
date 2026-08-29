import { db } from "../db/db.ts";
import {
  UsersTable,
  StoresTable,
  type UserRoles,
  RatingsTable,
} from "../models/index.ts";
import { count, eq } from "drizzle-orm";
import * as bcrypt from "bcrypt";
import { type Response } from "express";

export type UserType = {
  name: string;
  email: string;
  address: string;
  password: string;
  role: UserRoles;
};

export type StoreType = {
  name: string;
  email: string;
  address: string;
  owner_id: string;
  featuredImage: string;
};

export async function createUser(user: UserType, res: Response) {
  // checking if the user already exists
  const existingUser = await db
    .select()
    .from(UsersTable)
    .where(eq(UsersTable.email, user.email))
    .limit(1);

  if (existingUser.length > 0) {
    return res.status(409).json({
      error: `An account with the email address ${user.email} already exists.`,
    });
  }

  // hashing the password
  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash(user.password, saltRounds);

  // setting the role
  let userRole: UserRoles;
  if (user.role) {
    userRole = user.role;
  } else {
    userRole = "normalUser";
  }
  if (user.email == process.env.ADMIN_EMAIL) {
    userRole = "adminUser";
  }

  const [result] = await db
    .insert(UsersTable)
    .values({
      name: user.name,
      email: user.email,
      password: hashedPassword,
      address: user.address,
      role: userRole,
    })
    .returning({ userId: UsersTable.id });

  const { userId } = result;

  if (userId) {
    return res
      .status(200)
      .json({ message: `User signup successfull with email ${user.email}` });
  }
}

export async function createStore(store: StoreType, res: Response) {
  // checkinf if the store already exists
  const existingStore = await db
    .select({ id: StoresTable.id })
    .from(StoresTable)
    .where(eq(StoresTable.email, store.email))
    .limit(1);

  if (existingStore.length > 0) {
    return res.status(409).json({
      error: `A store with the email address ${store.email} already exists.`,
    });
  }

  // creating the store

  const [result] = await db
    .insert(StoresTable)
    .values({
      name: store.name,
      email: store.email,
      address: store.address,
      owner_id: store.owner_id,
      featuredImage: store.featuredImage,
    })
    .returning({ storeId: StoresTable.id });

  const { storeId } = result;

  if (storeId) {
    return res.status(200).json({
      message: `Store creation successfull with email ${store.email}`,
    });
  }
}

export async function totalUsers() {
  const [result] = await db.select({ count: count() }).from(UsersTable);
  return result.count;
}

export async function totalStores() {
  const [result] = await db.select({ count: count() }).from(StoresTable);
  return result.count;
}

export async function totalRatings() {
  const [result] = await db.select({ count: count() }).from(RatingsTable);
  return result.count;
}

export async function allStores() {
  return await db.select().from(StoresTable);
}

export async function allUsers() {
  return await db
    .select({
      id: UsersTable.id,
      name: UsersTable.name,
      email: UsersTable.email,
      address: UsersTable.address,
      role: UsersTable.role,
    })
    .from(UsersTable);
}
