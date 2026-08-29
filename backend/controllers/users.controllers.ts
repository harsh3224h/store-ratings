import type { Request, Response } from "express";
import { db } from "../db/db.ts";
import {
  RatingsTable,
  StoresTable,
  UsersTable,
  type UserRoles,
} from "../models/index.ts";
import { and, eq, sql } from "drizzle-orm";
import * as bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
import { type AuthenticatedRequest } from "../middlewares/auth.middleware.ts";
import { createUser, type UserType } from "../db/actions.ts";

// account operations

export async function handleUserSignUp(req: Request, res: Response) {
  try {
    const { name, email, password, address } = req.body;

    // TODO: more validations can be implemented
    if (!name || !email || !password || !address) {
      return res
        .status(400)
        .json({ title: "Bad Request", detail: "Missing required fields." });
    }
    const user: UserType = {
      name,
      email,
      password,
      address,
      role: "normalUser",
    };

    return await createUser(user, res);
  } catch (error) {
    console.error("Something went wrong during user sign up.", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function handleUserLogIn(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ title: "Bad Request", detail: "Missing required fields." });
    }

    // checking if the user exist

    const user = await db.query.UsersTable.findFirst({
      where: {
        email: email,
      },
      columns: {
        password: true,
        id: true,
        role: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        error: `The user associated with the email address ${email} does not exist`,
      });
    }

    const { password: hashedPassword } = user;

    const comparedPassword = await bcrypt.compare(password, hashedPassword);

    if (!comparedPassword) {
      return res.status(401).json({
        error: `The password associated with the email address ${email} does not match.`,
      });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET!,
      {
        expiresIn: "15m",
      },
    );

    return res.status(200).json({
      message: `User logged in successfully`,
      token,
    });
  } catch (error) {
    console.error("Something went wrong during user log in.", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function handleUserDeletion(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const { password } = req.body;
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { userId } = req.user;

    const [user] = await db
      .select({
        password: UsersTable.password,
      })
      .from(UsersTable)
      .where(eq(UsersTable.id, userId));

    if (!user) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return res.status(401).json({
        error: "Invalid password",
      });
    }

    await db.delete(UsersTable).where(eq(UsersTable.id, userId));

    return res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Something went wrong during user deletion.", error);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
}

export async function updateAccountPassword(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    return res.status(401).json({ error: "You are not authorized" });
  }

  const { newPassword } = req.body;
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await db
    .update(UsersTable)
    .set({ password: hashedPassword })
    .where(eq(UsersTable.id, req.user.userId));

  return res.status(200).json({ message: "Password updated successfully." });
}

// store operations

export async function submitStoreRating(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    return res.status(401).json({ error: "You are not Authenticated" });
  }

  const { storeId, rating } = req.body;

  if (!storeId || rating === undefined || rating === null) {
    return res.status(400).json({
      error: "Missing required fields",
    });
  }

  if (
    typeof rating !== "number" ||
    !Number.isFinite(rating) ||
    rating < 0 ||
    rating > 5
  ) {
    return res.status(400).json({
      error: "Rating must be a number between 0 and 5",
    });
  }

  try {
    // checking if the user already rated or not
    const [existingRating] = await db
      .select({
        id: RatingsTable.user_id,
        storeId: RatingsTable.store_id,
      })
      .from(RatingsTable)
      .where(eq(RatingsTable.user_id, req.user.userId));

    if (existingRating) {
      return res.status(400).json({
        error: `User already rated for the store with id -> ${existingRating.storeId}`,
      });
    }

    // submitting a new rating
    const [ratingResult] = await db
      .insert(RatingsTable)
      .values({
        user_id: req.user.userId,
        store_id: storeId,
        rating,
      })
      .returning({ ratingId: RatingsTable.id });

    if (!ratingResult) {
      return res.status(400).json({ error: "Unable to submit rating" });
    }

    return res.status(200).json({
      message: "Rating submitted successfully",
      data: { ratingId: ratingResult.ratingId },
    });
  } catch (error) {
    console.error("Something went wrong during rating submission.", error);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
}

export async function updateRating(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({
      error: "You are not authenticated",
    });
  }

  const { newRating, storeId } = req.body;

  try {
    // Find the rating submitted by this user for this store
    const [existingRating] = await db
      .select({
        ratingId: RatingsTable.id,
      })
      .from(RatingsTable)
      .where(
        and(
          eq(RatingsTable.user_id, req.user.userId),
          eq(RatingsTable.store_id, storeId),
        ),
      );

    if (!existingRating) {
      return res.status(404).json({
        error: `No rating found for store with id -> ${storeId}`,
      });
    }

    // Update only that specific rating
    const [updatedRating] = await db
      .update(RatingsTable)
      .set({
        rating: newRating,
      })
      .where(eq(RatingsTable.id, existingRating.ratingId))
      .returning({
        id: RatingsTable.id,
      });

    if (!updatedRating) {
      return res.status(400).json({
        error: "Something bad happened while updating rating",
      });
    }

    return res.status(200).json({
      message: "Rating updated successfully",
      ratingId: updatedRating.id,
    });
  } catch (error) {
    console.error("Something went wrong during updating store rating.", error);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
}
export async function displayAllStore(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    return res.status(400).json({ error: "You are not authenticated" });
  }

  try {
    const result = await db
      .select({
        id: StoresTable.id,
        name: StoresTable.name,
        address: StoresTable.address,

        overallRating: sql<number>`COALESCE(AVG(${RatingsTable.rating}), 0)`,

        userRating: sql<number | null>`
      MAX(
        CASE
          WHEN ${RatingsTable.user_id} = ${req.user.userId}
          THEN ${RatingsTable.rating}
        END
      )
    `,
      })
      .from(StoresTable)
      .leftJoin(RatingsTable, eq(RatingsTable.store_id, StoresTable.id))
      .groupBy(StoresTable.id, StoresTable.name, StoresTable.address);

    if (!result) {
      return res.status(400).json({
        error:
          "Something went wrong while fetching all stores along with user ratings",
      });
    }

    return res
      .status(200)
      .json({ message: "Data fetched successfully", data: result });
  } catch (error) {
    console.error("Error while displaying all stores via user", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
