import { type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";

export type AuthenticatedRequest = Request & {
  user?: {
    userId: string;
    role: "normalUser" | "adminUser" | "storeOwner";
  };
};

export function ensureAuthenticated(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.header("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ error: "Access denied. No token provided." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET!);

    const { userId, role } = decodedToken as {
      userId: string;
      role: "adminUser" | "storeOwner" | "normalUser";
    };

    const authenticatedReq = req as AuthenticatedRequest;

    authenticatedReq.user = {
      userId,
      role,
    };

    return next();
  } catch (error) {
    return res
      .status(401)
      .json({ error: "Invalid or expired token." });
  }
}
