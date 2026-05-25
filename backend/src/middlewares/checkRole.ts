import { NextFunction } from "express";
import { sendError } from "../utils/response";

export function checkRole(requiredRole) {
    const required = String(requiredRole || "").toLowerCase();
    return function checkRoleMiddleware(req: Request, res: Response, next: NextFunction) {
        const role = String(req.user?.role || "").toLowerCase();
        if (!role) {
            return sendError(res, { status: 401, error: "Unauthorized", message: "Authentication is required." });
        }
        if (role !== required) {
            return sendError(res, { status: 403, error: "Forbidden", message: "You are not permitted to perform this action." });
        }
        return next();
    };
}

export const restrictTo = checkRole;
