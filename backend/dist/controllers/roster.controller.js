"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStudetSubmission = exports.getStudentAttendance = exports.updateStudentStatus = exports.permanentlyRemoveStudent = exports.getSingleStudent = exports.listAllStudents = exports.addStudentsInBulk = exports.addSingleStudent = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Enrollment_model_1 = __importDefault(require("../models/Enrollment.model"));
const zod_1 = __importDefault(require("zod"));
const sendNotification_1 = require("../utils/sendNotification");
const User_model_1 = __importDefault(require("../models/User.model"));
const Bootcamp_model_1 = __importDefault(require("../models/Bootcamp.model"));
const addStudentSchema = zod_1.default.object({
    student: zod_1.default.string().min(1, "Student ID is required"),
});
const bulkSchema = zod_1.default.object({
    students: zod_1.default.array(zod_1.default.string().min(1)),
});
const updateStatusSchema = zod_1.default.object({
    status: zod_1.default.enum(["active", "dropped", "completed"]),
});
const addSingleStudent = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    try {
        const { student } = addStudentSchema.parse(req.body);
        let enrollment = await Enrollment_model_1.default.findOne({
            bootcamp: bootcampId,
            student,
        });
        // Fetch bootcamp and student details for notification
        const bootcamp = await Bootcamp_model_1.default.findById(bootcampId).lean();
        const studentUser = await User_model_1.default.findById(student).lean();
        if (!bootcamp || !studentUser) {
            return res.status(404).json({
                success: false,
                message: "Bootcamp or student not found",
            });
        }
        // Notification payload
        const notificationPayload = {
            userId: studentUser._id,
            title: `Bootcamp Invitation`,
            message: `You have been invited to join the bootcamp: ${bootcamp.name}`,
            type: "BOOTCAMP_INVITE",
        };
        if (enrollment) {
            if (enrollment.status === "active") {
                return res.status(400).json({
                    success: false,
                    message: "Student already enrolled",
                });
            }
            // reactivate
            enrollment.status = "active";
            enrollment.leftAt = null;
            await enrollment.save();
            // Send notification for re-enrollment
            await (0, sendNotification_1.sendNotification)(notificationPayload);
            return res.json({
                success: true,
                message: "Student re-enrolled",
                data: enrollment,
            });
        }
        enrollment = await Enrollment_model_1.default.create({
            bootcamp: bootcampId,
            student,
        });
        // Send notification for new enrollment
        await (0, sendNotification_1.sendNotification)(notificationPayload);
        return res.status(201).json({
            success: true,
            message: "Student added to roster",
            data: enrollment,
        });
    }
    catch (error) {
        if (error instanceof zod_1.default.ZodError) {
            return res.status(400).json({
                success: false,
                message: error.issues,
            });
        }
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.addSingleStudent = addSingleStudent;
const addStudentsInBulk = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    try {
        const { students } = bulkSchema.parse(req.body);
        if (!students.length) {
            return res.status(400).json({
                success: false,
                message: "Students array cannot be empty",
            });
        }
        const ops = students.map((studentId) => ({
            updateOne: {
                filter: {
                    bootcamp: new mongoose_1.default.Types.ObjectId(bootcampId),
                    student: new mongoose_1.default.Types.ObjectId(studentId),
                },
                update: {
                    $set: {
                        status: "active",
                        leftAt: null,
                    },
                    $setOnInsert: {
                        bootcamp: new mongoose_1.default.Types.ObjectId(bootcampId),
                        student: new mongoose_1.default.Types.ObjectId(studentId),
                        joinedAt: new Date(),
                    },
                },
                upsert: true, //create if missing
            },
        }));
        const result = await Enrollment_model_1.default.bulkWrite(ops, {
            ordered: false,
        });
        // Fetch bootcamp details once
        const bootcamp = await Bootcamp_model_1.default.findById(bootcampId).lean();
        if (bootcamp) {
            // Fetch all student users in bulk
            const users = await User_model_1.default.find({ _id: { $in: students } }).lean();
            // Send notification to each student
            await Promise.all(users.map(user => (0, sendNotification_1.sendNotification)({
                userId: user._id,
                title: 'Bootcamp Invitation',
                message: `You have been invited to join the bootcamp: ${bootcamp.name}`,
                type: 'BOOTCAMP_INVITE',
            })));
        }
        return res.status(200).json({
            success: true,
            message: "Bulk enrollment completed",
            data: {
                matched: result.matchedCount,
                modified: result.modifiedCount,
                upserted: result.upsertedCount,
            },
        });
    }
    catch (error) {
        if (error instanceof zod_1.default.ZodError) {
            return res.status(400).json({
                success: false,
                message: error.issues,
            });
        }
        return res.status(500).json({
            success: false,
            message: "Bulk enrollment failed",
        });
    }
};
exports.addStudentsInBulk = addStudentsInBulk;
const listAllStudents = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    try {
        const students = await Enrollment_model_1.default.find({
            bootcamp: bootcampId,
            status: "active",
        })
            .populate("student", "firstName email")
            .lean();
        return res.status(200).json({
            success: true,
            count: students.length,
            data: students,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch students",
        });
    }
};
exports.listAllStudents = listAllStudents;
const getSingleStudent = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    const studentId = Array.isArray(req.params.studentId) ? req.params.studentId[0] : req.params.studentId;
    try {
        const enrollment = await Enrollment_model_1.default.findOne({
            bootcamp: bootcampId,
            student: studentId,
        })
            .populate("student", "firstName email")
            .lean();
        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: "Student not found in this bootcamp",
            });
        }
        return res.status(200).json({
            success: true,
            data: enrollment,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch student",
        });
    }
};
exports.getSingleStudent = getSingleStudent;
const permanentlyRemoveStudent = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    const studentId = Array.isArray(req.params.studentId) ? req.params.studentId[0] : req.params.studentId;
    try {
        const deleted = await Enrollment_model_1.default.findOneAndDelete({
            bootcamp: bootcampId,
            student: studentId,
        });
        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Enrollment not found",
            });
        }
        // Fetch bootcamp and student details for notification
        const bootcamp = await Bootcamp_model_1.default.findById(bootcampId).lean();
        const studentUser = await User_model_1.default.findById(studentId).lean();
        if (bootcamp && studentUser) {
            await (0, sendNotification_1.sendNotification)({
                userId: studentUser._id,
                title: `Removed from Bootcamp`,
                message: `You have been removed from the bootcamp: ${bootcamp.name}`,
                type: "BOOTCAMP_EXPELLED",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Enrollment permanently deleted",
            data: deleted,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to delete enrollment",
        });
    }
};
exports.permanentlyRemoveStudent = permanentlyRemoveStudent;
const updateStudentStatus = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    const studentId = Array.isArray(req.params.studentId) ? req.params.studentId[0] : req.params.studentId;
    try {
        const { status } = updateStatusSchema.parse(req.body);
        const enrollment = await Enrollment_model_1.default.findOne({
            bootcamp: bootcampId,
            student: studentId,
        });
        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: "Enrollment not found",
            });
        }
        // prevent useless updates
        if (enrollment.status === status) {
            return res.status(400).json({
                success: false,
                message: `Student already ${status}`,
            });
        }
        enrollment.status = status;
        if (status === "dropped") {
            enrollment.leftAt = new Date();
        }
        if (status === "active") {
            enrollment.leftAt = null;
        }
        if (status === "completed") {
            enrollment.leftAt = new Date();
        }
        await enrollment.save();
        return res.status(200).json({
            success: true,
            message: "Student status updated",
            data: enrollment,
        });
    }
    catch (error) {
        if (error instanceof zod_1.default.ZodError) {
            return res.status(400).json({
                success: false,
                message: error.issues,
            });
        }
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to update student status",
        });
    }
};
exports.updateStudentStatus = updateStudentStatus;
const getStudentAttendance = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    const studentId = Array.isArray(req.params.studentId) ? req.params.studentId[0] : req.params.studentId;
    try {
    }
    catch (error) { }
};
exports.getStudentAttendance = getStudentAttendance;
const getStudetSubmission = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    const studentId = Array.isArray(req.params.studentId) ? req.params.studentId[0] : req.params.studentId;
    try {
    }
    catch (error) { }
};
exports.getStudetSubmission = getStudetSubmission;
