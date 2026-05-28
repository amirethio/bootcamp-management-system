"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitTask = exports.getTaskDetail = exports.getAssignedTasks = void 0;
const zod_1 = __importDefault(require("zod"));
const Enrollment_model_1 = __importDefault(require("../models/Enrollment.model"));
const Task_model_1 = __importDefault(require("../models/Task.model"));
const Submission_model_1 = __importDefault(require("../models/Submission.model"));
const getAssignedTasks = async (req, res) => {
    try {
        const enrollments = await Enrollment_model_1.default.find({
            student: req.user.id,
            status: 'active'
        }).select("bootcamp");
        if (enrollments.length === 0)
            return res.json({
                message: "Not registered in any bootcamp",
                tasks: []
            });
        const bootcampIds = enrollments.map(enrollment => enrollment.bootcamp);
        const tasks = await Task_model_1.default.find({ bootcamp: { $in: bootcampIds } })
            .populate("bootcamp", "name")
            .populate("instructor", "firstName lastName email")
            .sort({ deadline: -1 })
            .lean();
        if (tasks.length === 0)
            return res.status(200).json({
                message: "No tasks assigned",
                tasks: []
            });
        res.status(200).json({
            message: "Assigned tasks retrieved successfully",
            tasks
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
            message: err.message
        });
    }
};
exports.getAssignedTasks = getAssignedTasks;
const getTaskDetailSchema = zod_1.default.object({
    taskId: zod_1.default.string().min(1, "Task ID is required")
});
const getTaskDetail = async (req, res) => {
    const parseResult = getTaskDetailSchema.safeParse(req.params);
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(e => e.message);
        return res.status(400).json({
            error: "Validation Error",
            message: errors.join(", ")
        });
    }
    try {
        const { taskId } = parseResult.data;
        const enrollments = await Enrollment_model_1.default.find({
            student: req.user.id,
            status: 'active'
        }).select("bootcamp");
        if (enrollments.length === 0)
            return res.json({
                message: "Not registered to any bootcamp",
                task: null
            });
        const bootcampIds = enrollments.map(enrollment => enrollment.bootcamp);
        const task = await Task_model_1.default.findOne({
            bootcamp: { $in: bootcampIds },
            _id: taskId
        })
            .populate("bootcamp", "name")
            .populate("instructor", "firstName lastName email");
        if (!task)
            return res.status(404).json({
                error: "Not Found",
                message: "Task not found or not assigned to you"
            });
        res.status(200).json({
            message: "Task retrieved successfully",
            task
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
            message: err.message
        });
    }
};
exports.getTaskDetail = getTaskDetail;
const submitTaskSchema = zod_1.default.object({
    githubLink: zod_1.default.string().url().optional(),
    taskId: zod_1.default.string().min(1, "Task ID is required")
});
const submitTask = async (req, res) => {
    const studentId = req.user.id;
    const parseResult = submitTaskSchema.safeParse({ ...req.body, taskId: Array.isArray(req.params.taskId) ? req.params.taskId[0] : req.params.taskId });
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(e => e.message);
        return res.status(400).json({
            error: "Validation Error",
            message: errors.join(", ")
        });
    }
    const { taskId, githubLink } = parseResult.data;
    try {
        const prevSubmission = await Submission_model_1.default.findOne({ task: taskId, student: studentId }).sort({ version: -1 });
        if (prevSubmission)
            return res.status(409).json({
                error: "Submission Conflict",
                message: "You have already submitted this task. Please update your existing submission if you want to make changes."
            });
        const task = await Task_model_1.default.findById(taskId).populate("bootcamp");
        if (!task)
            return res.status(404).json({ error: "Not Found", message: "Task not found" });
        const enrollment = await Enrollment_model_1.default.findOne({
            bootcamp: task.bootcamp._id,
            student: studentId,
            status: 'active'
        });
        if (!enrollment)
            return res.status(403).json({ error: "Forbidden", message: "You are not registered in this bootcamp" });
        const { submissionType } = task;
        const fileUrl = req.file ? (req.file.path || req.file.url) : undefined;
        if (submissionType === "File" && !fileUrl) {
            return res.status(400).json({ error: "Validation Error", message: "File is required for this task" });
        }
        if (submissionType === "Link" && !githubLink) {
            return res.status(400).json({ error: "Validation Error", message: "Link is required for this task" });
        }
        if (submissionType === "Both" && !fileUrl && !githubLink) {
            return res.status(400).json({ error: "Validation Error", message: "Either file or link is required for this task" });
        }
        const submission = await Submission_model_1.default.create({
            task: taskId,
            student: studentId,
            bootcamp: task.bootcamp._id,
            fileUrl,
            githubLink,
            version: 1,
        });
        return res.status(201).json({
            message: "Task submitted successfully",
            submission,
        });
    }
    catch (err) {
        return res.status(500).json({ error: "Internal Server Error", message: err.message });
    }
};
exports.submitTask = submitTask;
