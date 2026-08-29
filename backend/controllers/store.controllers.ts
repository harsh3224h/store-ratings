import { type Request, type Response } from "express";
import { db } from "../db/db.ts";
import { StoresTable } from "../models/index.ts";

export async function getAllStores(req: Request, res: Response) {
  const result = await db.select().from(StoresTable);

  return res.status(200).json(result);
}
