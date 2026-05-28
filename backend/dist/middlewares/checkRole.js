"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.restrictTo = restrictTo;
const response_1 = require("../utils/response");
function restrictTo(requiredRole) {
    const checkRoleMiddleware = (req, res, next) => {
        const userRole = req.user?.role;
        if (!userRole) {
            return (0, response_1.sendError)(res, {
                status: 401,
                error: "Unauthorized",
                message: "Authentication is required.",
            });
        }
        if (userRole !== requiredRole.toLowerCase()) {
            return (0, response_1.sendError)(res, {
                status: 403,
                error: "Forbidden",
                message: "You are not permitted to perform this action.",
            });
        }
        return next();
    };
    return checkRoleMiddleware;
}
