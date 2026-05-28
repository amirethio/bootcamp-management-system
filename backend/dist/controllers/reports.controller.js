"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSystemOverview = void 0;
const Bootcamp_model_1 = __importDefault(require("../models/Bootcamp.model"));
const User_model_1 = __importDefault(require("../models/User.model"));
const Division_model_1 = __importDefault(require("../models/Division.model"));
const Session_model_1 = __importDefault(require("../models/Session.model"));
const Enrollment_model_1 = __importDefault(require("../models/Enrollment.model"));
const getSystemOverview = async (req, res, next) => {
    try {
        // Get bootcamp statistics
        const totalBootcamps = await Bootcamp_model_1.default.countDocuments();
        const activeBootcamps = await Bootcamp_model_1.default.countDocuments({ isActive: true });
        const inactiveBootcamps = totalBootcamps - activeBootcamps;
        // Get student statistics
        const totalStudents = await User_model_1.default.countDocuments({ role: "Student" });
        const activeStudents = await User_model_1.default.countDocuments({
            role: "Student",
            status: "Active",
        });
        // Get enrolled students count from Enrollment
        const enrolledStudents = await Enrollment_model_1.default.countDocuments({
            status: "active",
        });
        // Get session statistics
        const totalSessions = await Session_model_1.default.countDocuments();
        const completedSessions = await Session_model_1.default.countDocuments({
            status: "Completed",
        });
        const now = new Date();
        const scheduledSessions = await Session_model_1.default.countDocuments({
            startTime: { $gt: now },
            status: { $ne: "Completed" },
        });
        // Get division count
        const totalDivisions = await Division_model_1.default.countDocuments();
        // Get instructor count (users with role Admin or those assigned as lead instructors)
        const instructorCount = await User_model_1.default.countDocuments({ role: "Admin" });
        return res.status(200).json({
            success: true,
            data: {
                bootcamps: {
                    total: totalBootcamps,
                    active: activeBootcamps,
                    inactive: inactiveBootcamps,
                },
                students: {
                    total: totalStudents,
                    active: activeStudents,
                    enrolled: enrolledStudents,
                },
                sessions: {
                    total: totalSessions,
                    completed: completedSessions,
                    scheduled: scheduledSessions,
                },
                divisions: totalDivisions,
                instructors: instructorCount,
            },
        });
    }
    catch (err) {
        next(err);
    }
};
exports.getSystemOverview = getSystemOverview;
