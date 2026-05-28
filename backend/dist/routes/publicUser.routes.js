"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("../controllers/user.controller");
const auth_1 = __importDefault(require("../middlewares/auth"));
/**
 * Public user routes - accessible to all authenticated users
 * Used by instructors and helpers to search for users when creating sessions, adding helpers, etc.
 */
const router = (0, express_1.Router)();
// List users - accessible to all authenticated users
router.get("/", auth_1.default, user_controller_1.listUsers);
// Create user - accessible to all authenticated users (instructors can create users)
router.post("/create", auth_1.default, user_controller_1.createUserByInstructor);
exports.default = router;
