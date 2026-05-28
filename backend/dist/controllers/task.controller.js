"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSubmissionStats = exports.getAllSubmissionForTask = exports.deleteTask = exports.updateTask = exports.getTaskById = exports.getAllTasks = exports.createTask = void 0;
const zod_1 = __importDefault(require("zod"));
const Task_model_1 = __importDefault(require("../models/Task.model"));
const Bootcamp_model_1 = __importDefault(require("../models/Bootcamp.model"));
const Submission_model_1 = __importDefault(require("../models/Submission.model"));
const createTaskSchema = zod_1.default.object({
    title: zod_1.default.string().min(1, "Title is required"),
    description: zod_1.default.string().min(1, "Description is required"),
    bootcampId: zod_1.default.string().min(1, "Bootcamp ID is required"),
    deadline: zod_1.default.string().refine(dateStr => !isNaN(Date.parse(dateStr)), {
        message: "Invalid date format"
    }),
    submissionType: zod_1.default.enum(["File", "Link", "Both"]),
    maxScore: zod_1.default.number().optional()
});
const createTask = async (req, res) => {
    const parseResult = createTaskSchema.safeParse({
        title: req.body.title,
        description: req.body.description,
        bootcampId: Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId,
        deadline: req.body.deadline,
        submissionType: req.body.submissionType,
        maxScore: req.body.maxScore
    });
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(err => err.message);
        return res.status(400).json({
            error: "Validation Error",
            message: errors.join(", ")
        });
    }
    try {
        const { title, description, bootcampId, deadline, submissionType, maxScore } = parseResult.data;
        const bootcamp = await Bootcamp_model_1.default.findById(bootcampId);
        if (!bootcamp)
            return res.status(404).json({ error: "Bootcamp not found" });
        if (!bootcamp.leadInstructor)
            return res.status(400).json({ error: "Bootcamp lead instructor not assigned" });
        const newTask = await Task_model_1.default.create({
            title,
            description,
            bootcamp: bootcamp._id,
            instructor: bootcamp.leadInstructor,
            deadline: new Date(deadline),
            submissionType,
            maxScore
        });
        res.status(201).json({
            message: "Task created successfully",
            task: newTask
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Server Error",
            message: err.message
        });
    }
};
exports.createTask = createTask;
const getTasksSchema = zod_1.default.object({
    bootcampId: zod_1.default.string().min(1, "Bootcamp ID is required")
});
const getAllTasks = async (req, res) => {
    const parseResult = getTasksSchema.safeParse({
        bootcampId: Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId
    });
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(err => err.message);
        return res.status(400).json({
            error: "Validation Error",
            message: errors.join(", ")
        });
    }
    try {
        const { bootcampId } = parseResult.data;
        const bootcamp = await Bootcamp_model_1.default.findById(bootcampId);
        if (!bootcamp)
            return res.status(404).json({ error: "Bootcamp not found" });
        const tasks = await Task_model_1.default.find({ bootcamp: bootcampId }).populate("instructor", "firstName lastName email");
        res.status(200).json({
            message: tasks.length === 0 ? "No tasks found for this bootcamp" : "Tasks retrieved successfully",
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
exports.getAllTasks = getAllTasks;
const getTaskByIdSchema = zod_1.default.object({
    bootcampId: zod_1.default.string().min(1, "Bootcamp ID is required"),
    taskId: zod_1.default.string().min(1, "Task ID is required")
});
const getTaskById = async (req, res) => {
    const parseResult = getTaskByIdSchema.safeParse({
        bootcampId: Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId,
        taskId: Array.isArray(req.params.taskId) ? req.params.taskId[0] : req.params.taskId
    });
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(err => err.message);
        return res.status(400).json({
            error: "Validation Error",
            message: errors.join(", ")
        });
    }
    try {
        const { bootcampId, taskId } = parseResult.data;
        const bootcamp = await Bootcamp_model_1.default.findById(bootcampId);
        if (!bootcamp)
            return res.status(404).json({ error: "Bootcamp not found" });
        const task = await Task_model_1.default.findOne({ bootcamp: bootcampId, _id: taskId }).populate("instructor", "firstName lastName email");
        if (!task)
            return res.status(404).json({ error: "Task not found" });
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
exports.getTaskById = getTaskById;
const updateTaskSchema = zod_1.default.object({
    title: zod_1.default.string().min(1, "Title is required").optional(),
    description: zod_1.default.string().min(1, "Description is required").optional(),
    maxScore: zod_1.default.number().optional(),
    deadline: zod_1.default.string().refine(dateStr => !isNaN(Date.parse(dateStr)), {
        message: "Invalid date format"
    }).optional(),
    submissionType: zod_1.default.enum(["File", "Link", "Both"]).optional(),
    bootcampId: zod_1.default.string().min(1, "Bootcamp ID is required"),
    taskId: zod_1.default.string().min(1, "Task ID is required")
});
const updateTask = async (req, res) => {
    const parseResult = updateTaskSchema.safeParse({
        title: req.body.title,
        description: req.body.description,
        maxScore: req.body.maxScore,
        deadline: req.body.deadline,
        submissionType: req.body.submissionType,
        bootcampId: Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId,
        taskId: Array.isArray(req.params.taskId) ? req.params.taskId[0] : req.params.taskId
    });
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(err => err.message);
        return res.status(400).json({
            error: "Validation Error",
            message: errors.join(", ")
        });
    }
    try {
        const { title, description, maxScore, deadline, submissionType, taskId, bootcampId } = parseResult.data;
        const bootcamp = await Bootcamp_model_1.default.findById(bootcampId);
        if (!bootcamp)
            return res.status(404).json({ error: "Bootcamp not found" });
        const task = await Task_model_1.default.findById(taskId);
        if (!task)
            return res.status(404).json({ error: "Task not found" });
        if (title)
            task.title = title;
        if (description)
            task.description = description;
        if (maxScore !== undefined)
            task.maxScore = maxScore;
        if (deadline)
            task.deadline = new Date(deadline);
        if (submissionType)
            task.submissionType = submissionType;
        await task.save();
        res.status(200).json({
            message: "Task updated successfully",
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
exports.updateTask = updateTask;
const deleteTask = async (req, res) => {
    const parseResult = getTaskByIdSchema.safeParse({
        bootcampId: Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId,
        taskId: Array.isArray(req.params.taskId) ? req.params.taskId[0] : req.params.taskId
    });
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(err => err.message);
        return res.status(400).json({
            error: "Validation Error",
            message: errors.join(", ")
        });
    }
    try {
        const { bootcampId, taskId } = parseResult.data;
        const bootcamp = await Bootcamp_model_1.default.findById(bootcampId);
        if (!bootcamp)
            return res.status(404).json({ error: "Bootcamp not found" });
        const task = await Task_model_1.default.findByIdAndDelete(taskId);
        if (!task)
            return res.status(404).json({ error: "Task not found" });
        res.json({ message: "Task deleted successfully" });
    }
    catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
            message: err.message
        });
    }
};
exports.deleteTask = deleteTask;
const getAllSubmissionForTask = async (req, res) => {
    const parseResult = getTaskByIdSchema.safeParse(req.params);
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(err => err.message);
        return res.status(400).json({
            error: "Validation Error",
            message: errors.join(", ")
        });
    }
    try {
        const { bootcampId, taskId } = parseResult.data;
        const bootcamp = await Bootcamp_model_1.default.findById(bootcampId);
        if (!bootcamp)
            return res.status(404).json({ error: "Bootcamp not found" });
        const submission = await Submission_model_1.default.find({ task: taskId }).populate("student", "firstName lastName email");
        if (submission.length === 0)
            return res.status(200).json({ message: "No submissions were found" });
        res.status(200).json({
            message: "Submissions found",
            submission
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
            message: err.message
        });
    }
};
exports.getAllSubmissionForTask = getAllSubmissionForTask;
const getSubmissionStats = async (req, res) => {
    const parseResult = getTaskByIdSchema.safeParse(req.params);
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(err => err.message);
        return res.status(400).json({
            error: "Validation Error",
            message: errors.join(", ")
        });
    }
    try {
        const { bootcampId, taskId } = parseResult.data;
        const bootcamp = await Bootcamp_model_1.default.findById(bootcampId);
        if (!bootcamp)
            return res.status(404).json({ error: "Bootcamp not found" });
        const totalSubmissions = await Submission_model_1.default.countDocuments({ task: taskId });
        const gradedSubmissions = await Submission_model_1.default.countDocuments({ task: taskId, status: "Graded" });
        const pendingSubmissions = await Submission_model_1.default.countDocuments({ task: taskId, status: "Pending" });
        const returnedSubmissions = await Submission_model_1.default.countDocuments({ task: taskId, status: "Returned" });
        res.status(200).json({
            message: "Submission stats retrieved successfully",
            stats: {
                total: totalSubmissions,
                graded: gradedSubmissions,
                pending: pendingSubmissions,
                returned: returnedSubmissions
            }
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
            message: err.message
        });
    }
};
exports.getSubmissionStats = getSubmissionStats;
