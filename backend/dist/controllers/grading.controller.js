"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.returnForReSubmission = exports.gradeSubmission = exports.getStudentSubmission = exports.pendingSubmissions = void 0;
const zod_1 = __importDefault(require("zod"));
const Submission_model_1 = __importDefault(require("../models/Submission.model"));
const Task_model_1 = __importDefault(require("../models/Task.model"));
const sendNotification_1 = require("../utils/sendNotification");
const Bootcamp_model_1 = __importDefault(require("../models/Bootcamp.model"));
const pendingSubmissions = async (req, res) => {
    try {
        const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
        // Get all tasks for this bootcamp
        const tasks = await Task_model_1.default.find({ bootcamp: bootcampId }).select("_id");
        const taskIds = tasks.map(task => task._id);
        const pendings = await Submission_model_1.default.find({
            task: { $in: taskIds },
            status: "Pending"
        })
            .populate("task", "title deadline submissionType maxScore")
            .populate("student", "firstName lastName email")
            .sort({ createdAt: -1 });
        res.status(200).json({
            message: pendings.length === 0 ? "No pending submissions found." : "Pending submissions retrieved successfully.",
            pendings
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
            message: err.message
        });
    }
};
exports.pendingSubmissions = pendingSubmissions;
const getStudentSubmissionSchema = zod_1.default.object({
    submissionId: zod_1.default.string().min(1, "Submission ID is required")
});
const getStudentSubmission = async (req, res) => {
    const parseResult = getStudentSubmissionSchema.safeParse(req.params);
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(e => e.message).join(", ");
        return res.status(400).json({
            error: "Validation Error",
            message: errors
        });
    }
    try {
        const { submissionId } = parseResult.data;
        const submission = await Submission_model_1.default.findById(submissionId)
            .populate("task")
            .populate("student", "firstName lastName email");
        if (!submission) {
            return res.status(404).json({
                error: "Not Found",
                message: "Submission not found."
            });
        }
        res.status(200).json({
            message: "Submission retrieved successfully.",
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
exports.getStudentSubmission = getStudentSubmission;
const gradeSchema = zod_1.default.object({
    submissionId: zod_1.default.string().min(1, "Submission ID is required"),
    score: zod_1.default.number().min(0, "Score must be at least 0").max(100, "Score cannot exceed 100"),
    instructorFeedback: zod_1.default.string()
});
const gradeSubmission = async (req, res) => {
    const parseResult = gradeSchema.safeParse({
        submissionId: Array.isArray(req.params.submissionId) ? req.params.submissionId[0] : req.params.submissionId,
        score: req.body.score,
        instructorFeedback: req.body.instructorFeedback
    });
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(e => e.message).join(", ");
        return res.status(400).json({
            error: "Validation Error",
            message: errors
        });
    }
    try {
        const { submissionId, score, instructorFeedback } = parseResult.data;
        const submission = await Submission_model_1.default.findById(submissionId)
            .populate("student", "email firstName lastName")
            .populate("task", "title bootcamp");
        if (!submission) {
            return res.status(404).json({
                error: "Not Found",
                message: "Submission not found."
            });
        }
        submission.score = score;
        submission.instructorFeedback = instructorFeedback;
        submission.status = "Graded";
        await submission.save();
        // Notify student
        const student = submission.student;
        const task = submission.task;
        let bootcampName = "";
        if (task && task.bootcamp) {
            const bootcamp = await Bootcamp_model_1.default.findById(task.bootcamp).lean();
            if (bootcamp)
                bootcampName = bootcamp.name;
        }
        await (0, sendNotification_1.sendNotification)({
            userId: student._id,
            title: `Grade Posted`,
            message: `Your submission for '${task?.title || "a task"}'${bootcampName ? ` in ${bootcampName}` : ""} has been graded.`,
            type: "GRADE_POSTED",
        });
        res.status(200).json({
            message: "Submission graded successfully.",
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
exports.gradeSubmission = gradeSubmission;
const returnSubmissionSchema = zod_1.default.object({
    instructorFeedback: zod_1.default.string().min(1, "Instructor feedback is required"),
    submissionId: zod_1.default.string().min(1, "Submission ID is required")
});
const returnForReSubmission = async (req, res) => {
    const parseResult = returnSubmissionSchema.safeParse({
        instructorFeedback: req.body.instructorFeedback,
        submissionId: Array.isArray(req.params.submissionId) ? req.params.submissionId[0] : req.params.submissionId
    });
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(e => e.message).join(", ");
        return res.status(400).json({
            error: "Validation Error",
            message: errors
        });
    }
    try {
        const { submissionId, instructorFeedback } = parseResult.data;
        const submission = await Submission_model_1.default.findById(submissionId);
        if (!submission) {
            return res.status(404).json({
                error: "Not Found",
                message: "Submission not found."
            });
        }
        submission.instructorFeedback = instructorFeedback;
        submission.status = "Returned";
        await submission.save();
        res.status(200).json({
            message: "Returned for resubmission successfully"
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
            message: err.message
        });
    }
};
exports.returnForReSubmission = returnForReSubmission;
