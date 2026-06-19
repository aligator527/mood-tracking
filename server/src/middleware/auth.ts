import type { NextFunction, Request, Response } from "express";
import { COOKIE_NAME, verifyToken } from "../lib/auth.js";
import { ApiError } from "./error.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const bearer = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  const token = req.cookies?.[COOKIE_NAME] ?? bearer;

  if (!token) {
    throw new ApiError(401, "Authentication required");
  }

  try {
    const payload = verifyToken(token);
    req.userId = payload.sub;
    next();
  } catch {
    throw new ApiError(401, "Invalid or expired session");
  }
}
