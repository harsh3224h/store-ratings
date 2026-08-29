import { type Response, type NextFunction } from "express";
import { type AuthenticatedRequest } from "./auth.middleware.ts";

export type AdminRequest = AuthenticatedRequest & {
  user?: {
    isAdmin: "true" | "false";
  };
};

export async function ensureAdmin(
  req: AdminRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "You are not authorized" });
    }

    if (req.user.role != "adminUser") {
      return res
        .status(400)
        .json({ error: "Only admin user can access this route" });
    }

    req.user.isAdmin = "true";

    return next();
  } catch (error) {
    return next();
  }
}
