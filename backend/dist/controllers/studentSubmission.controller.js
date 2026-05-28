"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSubmissionGrade = exports.getPersonalSubmissions = exports.updateSubmission = void 0;
const zod_1 = __importDefault(require("zod"));
const Submission_model_1 = __importDefault(require("../models/Submission.model"));
const updateSubmissionSchema = zod_1.default.object({
    githubLink: zod_1.default.string().url("Invalid GitHub URL").optional(),
    submissionId: zod_1.default.string().min(1, "Submission ID is required")
});
const updateSubmission = async (req, res) => {
    const studentId = req.user.id;
    const parseResult = updateSubmissionSchema.safeParse({
        submissionId: Array.isArray(req.params.submissionId) ? req.params.submissionId[0] : req.params.submissionId,
        githubLink: req.body.githubLink
    });
    if (!parseResult.success) {
        return res.status(400).json({
            error: "Validation Error",
            message: parseResult.error.issues.map(e => e.message).join(", ")
        });
    }
    try {
        const { submissionId, githubLink } = parseResult.data;
        const submission = await Submission_model_1.default.findById(submissionId).populate("task");
        if (!submission)
            return res.status(404).json({ message: "Submission not found" });
        if (submission.student.toString() !== studentId.toString()) {
            return res.status(403).json({ error: "Forbidden", message: "You can only update your own work" });
        }
        if (submission.status === "Graded") {
            return res.status(400).json({
                error: "Bad Request",
                message: "Cannot update a graded submission. Please contact your instructor."
            });
        }
        const fileUrl = req.file ? (req.file.path || req.file.secure_url) : undefined;
        const task = submission.task;
        const { submissionType } = task;
        const hasFile = fileUrl || submission.fileUrl;
        const hasLink = githubLink || submission.githubLink;
        if (submissionType === "File" && !hasFile) {
            return res.status(400).json({ error: "Validation Error", message: "File is required" });
        }
        if (submissionType === "Link" && !hasLink) {
            return res.status(400).json({ error: "Validation Error", message: "Link is required" });
        }
        submission.githubLink = githubLink || submission.githubLink;
        if (fileUrl)
            submission.fileUrl = fileUrl;
        submission.status = "Pending";
        submission.version += 1;
        await submission.save();
        return res.status(200).json({
            message: `Resubmission (v${submission.version}) successful`,
            submission
        });
    }
    catch (err) {
        return res.status(500).json({ error: "Internal Server Error", message: err.message });
    }
};
exports.updateSubmission = updateSubmission;
const getPersonalSubmissions = async (req, res) => {
    const studentId = req.user.id;
    try {
        const submissions = await Submission_model_1.default.find({ student: studentId })
            .populate("task", "title submissionType")
            .sort({ createdAt: -1 })
            .lean();
        if (submissions.length === 0) {
            return res.status(200).json({
                message: "No submissions found",
                submissions: []
            });
        }
        return res.status(200).json({
            message: "Personal submissions retrieved successfully",
            submissions
        });
    }
    catch (err) {
        return res.status(500).json({ error: "Internal Server Error", message: err.message });
    }
};
exports.getPersonalSubmissions = getPersonalSubmissions;
const getSubmissionGradeSchema = zod_1.default.object({
    submissionId: zod_1.default.string().min(1, "Submission ID is required")
});
const getSubmissionGrade = async (req, res) => {
    const studentId = req.user.id;
    const parseResult = getSubmissionGradeSchema.safeParse({ submissionId: Array.isArray(req.params.submissionId) ? req.params.submissionId[0] : req.params.submissionId });
    if (!parseResult.success) {
        return res.status(400).json({
            error: "Validation Error",
            message: parseResult.error.issues.map(e => e.message).join(", ")
        });
    }
    try {
        const { submissionId } = parseResult.data;
        const submission = await Submission_model_1.default.findById(submissionId).populate("task", "title submissionType");
        if (!submission)
            return res.status(404).json({ message: "Submission not found" });
        if (submission.student.toString() !== studentId.toString()) {
            return res.status(403).json({ error: "Forbidden", message: "You can only view your own grades" });
        }
        if (submission.status !== "Graded") {
            submission.score = null;
            submission.instructorFeedback = "Not graded yet";
        }
        res.status(200).json({
            message: "Submission grade retrieved successfully",
            submission: {
                id: submission._id,
                task: submission.task,
                score: submission.score,
                feedback: submission.instructorFeedback
            }
        });
    }
    catch (err) {
        return res.status(500).json({ error: "Internal Server Error", message: err.message });
    }
};
exports.getSubmissionGrade = getSubmissionGrade;
