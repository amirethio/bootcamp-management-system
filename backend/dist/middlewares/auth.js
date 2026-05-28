"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const JWT_SECRET = process.env.ACCESS_TOKEN_SECRET || "your_jwt_secret_key";
/**
 * Auth middleware:
 * - Preferred: Authorization: Bearer <jwt> (expects payload `id` or `userId`)
 * - Fallback (temporary/dev): X-User-Id header with a Mongo ObjectId
 */
function protect(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Access token is required" });
    }
    const token = authHeader.split(" ")[1];
    try {
        req.user = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        return next();
    }
    catch (error) {
        console.log(error);
        return res.status(401).json({ message: "Invalid or expired access token" });
    }
}
exports.default = protect;
