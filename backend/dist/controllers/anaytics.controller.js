"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStudentPerformance = exports.getTaskCompletion = exports.getAttendanceTrend = exports.getOverview = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Enrollment_model_1 = __importDefault(require("../models/Enrollment.model"));
const Attendance_model_1 = __importDefault(require("../models/Attendance.model"));
const Task_model_1 = __importDefault(require("../models/Task.model"));
const Submission_model_1 = __importDefault(require("../models/Submission.model"));
const getOverview = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    try {
        const stats = await Enrollment_model_1.default.aggregate([
            {
                $match: {
                    bootcamp: new mongoose_1.default.Types.ObjectId(bootcampId),
                },
            },
            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 },
                },
            },
        ]);
        const result = {
            total: 0,
            active: 0,
            dropped: 0,
            completed: 0,
        };
        for (const s of stats) {
            result.total += s.count;
            const status = s._id;
            result[status] = s.count;
        }
        return res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch overview",
        });
    }
};
exports.getOverview = getOverview;
const getAttendanceTrend = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    try {
        const data = await Attendance_model_1.default.aggregate([
            {
                $match: {
                    bootcamp: new mongoose_1.default.Types.ObjectId(bootcampId),
                },
            },
            {
                $group: {
                    _id: "$session",
                    present: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "Present"] }, 1, 0],
                        },
                    },
                    total: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);
        return res.status(200).json({
            success: true,
            data,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch attendance trend",
        });
    }
};
exports.getAttendanceTrend = getAttendanceTrend;
const getTaskCompletion = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    try {
        const bootcampObjectId = new mongoose_1.default.Types.ObjectId(bootcampId);
        //active student
        const totalStudents = await Enrollment_model_1.default.countDocuments({
            bootcamp: bootcampObjectId,
            status: "active",
        });
        //  total tasks
        const totalTasks = await Task_model_1.default.countDocuments({
            bootcamp: bootcampObjectId,
        });
        // UNIQUE submissions
        const uniqueSubmissions = await Submission_model_1.default.aggregate([
            {
                $match: {
                    bootcamp: bootcampObjectId,
                },
            },
            {
                $group: {
                    _id: {
                        student: "$student",
                        task: "$task",
                    },
                },
            },
            {
                $count: "count",
            },
        ]);
        const actualSubmissions = uniqueSubmissions[0]?.count || 0;
        // 4. expected
        const expectedSubmissions = totalStudents * totalTasks;
        const completionRate = expectedSubmissions === 0 ? 0 : actualSubmissions / expectedSubmissions;
        return res.status(200).json({
            success: true,
            data: {
                totalStudents,
                totalTasks,
                expectedSubmissions,
                actualSubmissions,
                completionRate,
            },
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to compute task completion",
        });
    }
};
exports.getTaskCompletion = getTaskCompletion;
const getStudentPerformance = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    try {
        const bootcampObjectId = new mongoose_1.default.Types.ObjectId(bootcampId);
        //  students
        const students = await Enrollment_model_1.default.find({
            bootcamp: bootcampObjectId,
            status: "active",
        }).lean();
        const studentIds = students.map((s) => s.student);
        const attendance = await Attendance_model_1.default.aggregate([
            {
                $match: {
                    bootcamp: bootcampObjectId,
                    student: { $in: studentIds },
                },
            },
            {
                $group: {
                    _id: "$student",
                    present: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "Present"] }, 1, 0],
                        },
                    },
                    total: { $sum: 1 },
                },
            },
        ]);
        // submission
        const submissions = await Submission_model_1.default.aggregate([
            {
                $match: {
                    bootcamp: bootcampObjectId,
                    student: { $in: studentIds },
                },
            },
            {
                $group: {
                    _id: {
                        student: "$student",
                        task: "$task",
                    },
                },
            },
            {
                $group: {
                    _id: "$_id.student",
                    completedTasks: { $sum: 1 },
                },
            },
        ]);
        // tasks count
        const totalTasks = await Task_model_1.default.countDocuments({
            bootcamp: bootcampObjectId,
        });
        const attendanceMap = new Map(attendance.map((a) => [a._id.toString(), a]));
        const submissionMap = new Map(submissions.map((s) => [s._id.toString(), s.completedTasks]));
        //merge results
        const result = students.map((s) => {
            const att = attendanceMap.get(s.student.toString());
            const sub = submissionMap.get(s.student.toString()) || 0;
            const attendanceRate = att && att.total ? att.present / att.total : 0;
            const taskRate = totalTasks ? sub / totalTasks : 0;
            return {
                student: s.student,
                attendanceRate,
                taskCompletionRate: taskRate,
            };
        });
        return res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to get student performance",
        });
    }
};
exports.getStudentPerformance = getStudentPerformance;
