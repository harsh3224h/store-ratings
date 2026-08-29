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

  if (!authHeader) {
    return next();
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
    return next();
  }
}
