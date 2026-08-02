import { NextFunction } from "express";
import { sendError } from "../utils/response";

export function restrictTo(requiredRole: string) {
  const checkRoleMiddleware = (req: any, res: any, next: NextFunction) => {
    const userRole = req.user?.role;
    if (!userRole) {
      return sendError(res, {
        status: 401,
        error: "Unauthorized",
        message: "Authentication is required.",
      });
    }
    if (userRole !== requiredRole.toLowerCase()) {
      return sendError(res, {
        status: 403,
        error: "Forbidden",
        message: "You are not permitted to perform this action.",
      });
    }
    return next();
  };
  return checkRoleMiddleware;
}
