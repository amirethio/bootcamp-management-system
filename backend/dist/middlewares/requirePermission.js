"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requirePermission = void 0;
// requirePermission.js
const mongoose_1 = __importDefault(require("mongoose"));
const Bootcamp_model_1 = __importDefault(require("../models/Bootcamp.model"));
const BootcampHelper_model_1 = __importDefault(require("../models/BootcampHelper.model"));
const Enrollment_model_1 = __importDefault(require("../models/Enrollment.model"));
const requirePermission = (options = {}, student = false) => {
    // Support both: requirePermission("edit_progress") 
    // and: requirePermission({ permission: "edit_progress", student: true })
    const permission = typeof options === 'string' ? options : options.permission;
    const allowStudent = typeof options === 'string' ? student : options.student ?? student;
    return async (req, res, next) => {
        // Ensure bootcampId exists in params (requires mergeParams: true in router)
        const { bootcampId } = req.params;
        const userId = req.user.id;
        try {
            if (!bootcampId || !mongoose_1.default.isValidObjectId(bootcampId)) {
                return res.status(400).json({
                    error: "Validation Error",
                    message: "Invalid or missing bootcamp id",
                });
            }
            const bootcamp = await Bootcamp_model_1.default.findById(bootcampId);
            if (!bootcamp) {
                return res.status(404).json({
                    error: "Not Found",
                    message: "Bootcamp not found.",
                });
            }
            // 1. Admin Bypass
            if (req.user.role === "Admin")
                return next();
            // 2. Lead Instructor Bypass
            if (bootcamp.leadInstructor?.toString() === userId)
                return next();
            // 3. Student Check (if allowed)
            if (allowStudent) {
                const isStudent = await Enrollment_model_1.default.findOne({
                    bootcamp: bootcampId,
                    student: userId,
                    status: "active"
                });
                if (isStudent)
                    return next();
            }
            // 4. Helper/Staff Check
            const member = await BootcampHelper_model_1.default.findOne({
                bootcamp: bootcampId,
                user: userId,
            });
            if (!member) {
                return res.status(403).json({
                    error: "Forbidden",
                    message: "You do not have access to this bootcamp.",
                });
            }
            // 5. Specific Permission Check
            // If no specific permission string was provided, being a member is enough
            if (!permission)
                return next();
            const permissions = member.permissions;
            if (!permissions?.[permission]) {
                return res.status(403).json({
                    error: "Forbidden",
                    message: `Missing '${permission}' permission.`,
                });
            }
            next();
        }
        catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            return res.status(500).json({
                error: "Internal Server Error",
                message,
            });
        }
    };
};
exports.requirePermission = requirePermission;
