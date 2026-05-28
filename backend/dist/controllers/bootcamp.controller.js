"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStudentBootcamps = exports.getBootcampById = exports.getMyBootcampRole = exports.getMyBootcamps = void 0;
const Bootcamp_model_1 = __importDefault(require("../models/Bootcamp.model"));
const BootcampHelper_model_1 = __importDefault(require("../models/BootcampHelper.model"));
const Enrollment_model_1 = __importDefault(require("../models/Enrollment.model"));
/**
 * Get all bootcamps for the current user
 * Returns bootcamps where user is lead instructor, helper, or enrolled student
 */
const getMyBootcamps = async (req, res, next) => {
    try {
        const userId = req.user.id;
        // 1. Find bootcamps where user is lead instructor
        const leadBootcamps = await Bootcamp_model_1.default.find({ leadInstructor: userId })
            .populate("division_id", "name")
            .populate("leadInstructor", "firstName lastName email")
            .lean();
        // 2. Find bootcamps where user is helper
        const helperRecords = await BootcampHelper_model_1.default.find({ user: userId })
            .populate({
            path: "bootcamp",
            populate: [
                { path: "division_id", select: "name" },
                { path: "leadInstructor", select: "firstName lastName email" },
            ],
        })
            .lean();
        // 3. Find bootcamps where user is enrolled as student
        const enrollments = await Enrollment_model_1.default.find({ student: userId })
            .populate({
            path: "bootcamp",
            populate: [
                { path: "division_id", select: "name" },
                { path: "leadInstructor", select: "firstName lastName email" },
            ],
        })
            .lean();
        // 4. Combine and format results
        const bootcamps = [];
        // Add lead instructor bootcamps
        for (const bootcamp of leadBootcamps) {
            const studentCount = await Enrollment_model_1.default.countDocuments({
                bootcamp: bootcamp._id,
            });
            bootcamps.push({
                ...bootcamp,
                role: "lead_instructor",
                permissions: {
                    studentManagement: true,
                    sessions: true,
                    attendance: true,
                    content: true,
                    tasks: true,
                    groups: true,
                    analytics: true,
                },
                studentCount,
            });
        }
        // Add helper bootcamps
        for (const helper of helperRecords) {
            if (helper.bootcamp) {
                const studentCount = await Enrollment_model_1.default.countDocuments({
                    bootcamp: helper.bootcamp._id,
                });
                bootcamps.push({
                    ...helper.bootcamp,
                    role: "helper",
                    permissions: helper.permissions || {},
                    studentCount,
                });
            }
        }
        // Add student bootcamps
        for (const enrollment of enrollments) {
            if (enrollment.bootcamp) {
                const studentCount = await Enrollment_model_1.default.countDocuments({
                    bootcamp: enrollment.bootcamp._id,
                });
                bootcamps.push({
                    ...enrollment.bootcamp,
                    role: "student",
                    permissions: {},
                    enrollmentStatus: enrollment.status,
                    studentCount,
                });
            }
        }
        // 5. Remove duplicates (in case user has multiple roles in same bootcamp)
        const uniqueBootcamps = [];
        const seenIds = new Set();
        for (const bootcamp of bootcamps) {
            if (!seenIds.has(bootcamp._id.toString())) {
                seenIds.add(bootcamp._id.toString());
                uniqueBootcamps.push(bootcamp);
            }
        }
        return res.status(200).json({
            success: true,
            data: uniqueBootcamps,
        });
    }
    catch (err) {
        console.error("Error in getMyBootcamps:", err);
        return next(err);
    }
};
exports.getMyBootcamps = getMyBootcamps;
/**
 * Get user's role and permissions for a specific bootcamp
 */
const getMyBootcampRole = async (req, res, next) => {
    try {
        const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
        const userId = req.user.id;
        // 1. Check if user is lead instructor
        const bootcamp = await Bootcamp_model_1.default.findById(bootcampId);
        if (!bootcamp) {
            return res.status(404).json({
                success: false,
                message: "Bootcamp not found",
            });
        }
        const isLeadInstructor = bootcamp.leadInstructor?.toString() === userId;
        if (isLeadInstructor) {
            return res.status(200).json({
                success: true,
                data: {
                    role: "lead_instructor",
                    permissions: {
                        studentManagement: true,
                        sessions: true,
                        attendance: true,
                        content: true,
                        tasks: true,
                        groups: true,
                        analytics: true,
                    },
                },
            });
        }
        // 2. Check if user is helper
        const helper = await BootcampHelper_model_1.default.findOne({
            bootcamp: bootcampId,
            user: userId,
        });
        if (helper) {
            return res.status(200).json({
                success: true,
                data: {
                    role: "helper",
                    permissions: helper.permissions || {},
                },
            });
        }
        // 3. Check if user is student
        const enrollment = await Enrollment_model_1.default.findOne({
            bootcamp: bootcampId,
            student: userId,
        });
        if (enrollment) {
            return res.status(200).json({
                success: true,
                data: {
                    role: "student",
                    permissions: {},
                    enrollmentStatus: enrollment.status,
                },
            });
        }
        // 4. User has no access
        return res.status(403).json({
            success: false,
            message: "You do not have access to this bootcamp",
        });
    }
    catch (err) {
        console.error("Error in getMyBootcampRole:", err);
        return next(err);
    }
};
exports.getMyBootcampRole = getMyBootcampRole;
/**
 * Get bootcamp by ID for non-admin users
 * Checks if user is lead instructor, helper, or enrolled student
 */
const getBootcampById = async (req, res, next) => {
    try {
        const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
        const userId = req.user.id;
        // 1. Find bootcamp
        const bootcamp = await Bootcamp_model_1.default.findById(bootcampId)
            .populate("division_id", "name")
            .populate("leadInstructor", "firstName lastName email")
            .lean();
        if (!bootcamp) {
            return res.status(404).json({
                success: false,
                message: "Bootcamp not found",
            });
        }
        // 2. Check access: Lead Instructor
        const isLeadInstructor = bootcamp.leadInstructor?._id?.toString() === userId;
        // 3. Check access: Helper
        const isHelper = await BootcampHelper_model_1.default.findOne({
            bootcamp: bootcampId,
            user: userId,
        });
        // 4. Check access: Student
        const isStudent = await Enrollment_model_1.default.findOne({
            bootcamp: bootcampId,
            student: userId,
        });
        // 5. Deny if no access
        if (!isLeadInstructor && !isHelper && !isStudent) {
            return res.status(403).json({
                success: false,
                message: "You do not have access to this bootcamp",
            });
        }
        // 6. Get enrollment count
        const enrollmentCount = await Enrollment_model_1.default.countDocuments({
            bootcamp: bootcampId,
            status: 'active'
        });
        // 7. Get session count
        const SessionModel = (await Promise.resolve().then(() => __importStar(require("../models/Session.model.js")))).default;
        const sessionCount = await SessionModel.countDocuments({
            bootcamp: bootcampId
        });
        // 8. Return bootcamp data with counts
        return res.status(200).json({
            success: true,
            data: {
                ...bootcamp,
                enrollmentCount,
                sessionCount,
            },
        });
    }
    catch (err) {
        console.error("Error in getBootcampById:", err);
        return next(err);
    }
};
exports.getBootcampById = getBootcampById;
// Get all bootcamps a student is enrolled in
const getStudentBootcamps = async (req, res) => {
    try {
        // Find all active enrollments for the current user
        const enrollments = await Enrollment_model_1.default.find({ student: req.user.id, status: "active" }).select("bootcamp");
        if (!enrollments.length) {
            return res.status(200).json({
                message: "Student is not enrolled in any bootcamp",
                bootcamps: []
            });
        }
        const bootcampIds = enrollments.map(e => e.bootcamp);
        const bootcamps = await Bootcamp_model_1.default.find({ _id: { $in: bootcampIds } })
            .populate("division_id", "name")
            .populate("leadInstructor", "firstName lastName email")
            .lean();
        res.status(200).json({
            message: "Student bootcamps retrieved successfully",
            bootcamps
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
            message: err.message
        });
    }
};
exports.getStudentBootcamps = getStudentBootcamps;
