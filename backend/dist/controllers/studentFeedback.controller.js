"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSessionFeedback = exports.getOwnFeedbackSubmissions = exports.submitSessionFeedback = exports.getFeedbackAwaitingSessions = void 0;
const Session_model_1 = __importDefault(require("../models/Session.model"));
const Feedback_model_1 = __importDefault(require("../models/Feedback.model"));
const Attendance_model_1 = __importDefault(require("../models/Attendance.model"));
const zod_1 = __importDefault(require("zod"));
const getFeedbackAwaitingSessions = async (req, res) => {
    try {
        const studentId = req.user.id;
        const attendedSessions = await Attendance_model_1.default.find({ student: studentId });
        const feedbacks = await Feedback_model_1.default.find({ student: studentId });
        const feedbackSessionIds = feedbacks.map(fb => fb.session.toString());
        const awaitingFeedbackSessions = attendedSessions.filter(attendance => !feedbackSessionIds.includes(attendance.session.toString()));
        res.status(200).json({
            message: "Sessions awaiting feedback retrieved successfully.",
            sessions: awaitingFeedbackSessions
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
            message: err.message
        });
    }
};
exports.getFeedbackAwaitingSessions = getFeedbackAwaitingSessions;
const submitFeedbackSchema = zod_1.default.object({
    sessionId: zod_1.default.string().nonempty(),
    rating: zod_1.default.number().min(1).max(5),
    comment: zod_1.default.string().optional()
});
const submitSessionFeedback = async (req, res) => {
    const parseResult = submitFeedbackSchema.safeParse({
        sessionId: Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId,
        rating: req.body.rating,
        comment: req.body.comment
    });
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(e => e.message);
        return res.status(400).json({
            error: "Validation Error",
            message: errors.join(", ")
        });
    }
    try {
        const { sessionId, rating, comment } = parseResult.data;
        const studentId = req.user.id;
        const session = await Session_model_1.default.findById(sessionId);
        if (!session) {
            return res.status(404).json({
                error: "Not Found",
                message: "Session not found"
            });
        }
        const hasAttended = await Attendance_model_1.default.exists({ session: sessionId, student: studentId, status: { $in: ["Present", "Late"] } });
        if (!hasAttended) {
            return res.status(400).json({
                error: "Bad Request",
                message: "You can only submit feedback for sessions you have attended"
            });
        }
        const existingFeedback = await Feedback_model_1.default.findOne({ session: sessionId, student: studentId });
        if (existingFeedback) {
            return res.status(400).json({
                error: "Bad Request",
                message: "Feedback for this session has already been submitted"
            });
        }
        const feedback = await Feedback_model_1.default.create({
            session: sessionId,
            student: studentId,
            rating,
            comment
        });
        res.status(201).json({
            message: "Feedback submitted successfully",
            feedback
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
            message: err.message
        });
    }
};
exports.submitSessionFeedback = submitSessionFeedback;
const getOwnFeedbackSubmissionsSchema = zod_1.default.object({
    sessionId: zod_1.default.string().nonempty()
});
const getOwnFeedbackSubmissions = async (req, res) => {
    const parseResult = getOwnFeedbackSubmissionsSchema.safeParse({
        sessionId: Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId
    });
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(e => e.message).join(", ");
        return res.status(400).json({
            error: "Validation Error",
            message: errors
        });
    }
    try {
        const { sessionId } = parseResult.data;
        const studentId = req.user.id;
        const feedbacks = await Feedback_model_1.default.find({ session: sessionId, student: studentId });
        res.status(200).json({
            message: "Feedback submissions retrieved successfully.",
            feedbacks
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
            message: err.message
        });
    }
};
exports.getOwnFeedbackSubmissions = getOwnFeedbackSubmissions;
const updateSessionFeedbackSchema = zod_1.default.object({
    sessionId: zod_1.default.string().nonempty(),
    rating: zod_1.default.number().min(1).max(5).optional(),
    comment: zod_1.default.string().optional()
});
const updateSessionFeedback = async (req, res) => {
    const parseResult = updateSessionFeedbackSchema.safeParse({
        sessionId: Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId,
        rating: req.body.rating,
        comment: req.body.comment
    });
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(e => e.message).join(", ");
        return res.status(400).json({
            error: "Validation Error",
            message: errors
        });
    }
    try {
        const { sessionId, rating, comment } = parseResult.data;
        const studentId = req.user.id;
        const feedback = await Feedback_model_1.default.findOne({ session: sessionId, student: studentId });
        if (!feedback) {
            return res.status(404).json({
                error: "Not Found",
                message: "Feedback not found for this session"
            });
        }
        if (feedback.createdAt && (new Date().getTime() - feedback.createdAt.getTime()) > 48 * 60 * 60 * 1000) {
            return res.status(400).json({
                error: "Bad Request",
                message: "Feedback can only be updated within 48 hours of submission"
            });
        }
        if (rating)
            feedback.rating = rating;
        if (comment)
            feedback.comment = comment;
        await feedback.save();
        res.status(200).json({
            message: "Feedback updated successfully",
            feedback
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
            message: err.message
        });
    }
};
exports.updateSessionFeedback = updateSessionFeedback;
