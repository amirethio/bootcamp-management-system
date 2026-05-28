"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.instructorFeedbackStats = exports.getFeedbackPerSession = exports.getFeedbackPerBootcamp = exports.getSessionFeedback = exports.requestSessionFeedback = void 0;
const zod_1 = __importDefault(require("zod"));
const Session_model_1 = __importDefault(require("../models/Session.model"));
const Feedback_model_1 = __importDefault(require("../models/Feedback.model"));
const Bootcamp_model_1 = __importDefault(require("../models/Bootcamp.model"));
const BootcampHelper_model_1 = __importDefault(require("../models/BootcampHelper.model"));
const Attendance_model_1 = __importDefault(require("../models/Attendance.model"));
const User_model_1 = __importDefault(require("../models/User.model"));
const sendNotification_1 = require("../utils/sendNotification");
// Instructor requests feedback from students for a session
const requestFeedbackSchema = zod_1.default.object({
    bootcampId: zod_1.default.string().min(1, "Bootcamp ID is required"),
    sessionId: zod_1.default.string().min(1, "Session ID is required"),
});
const requestSessionFeedback = async (req, res) => {
    const parseResult = requestFeedbackSchema.safeParse(req.params);
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(e => e.message).join(", ");
        return res.status(400).json({
            error: "Validation Error",
            message: errors,
        });
    }
    try {
        const { bootcampId, sessionId } = parseResult.data;
        // Validate session and bootcamp
        const session = await Session_model_1.default.findById(sessionId).lean();
        if (!session || session.bootcamp.toString() !== bootcampId) {
            return res.status(404).json({
                error: "Not Found",
                message: "Session not found in this bootcamp",
            });
        }
        // Get all students who attended the session (Present or Late)
        const attendance = await Attendance_model_1.default.find({
            session: sessionId,
            status: { $in: ["Present", "Late"] },
        }).lean();
        if (!attendance.length) {
            return res.status(200).json({
                message: "No students attended this session.",
            });
        }
        // Get student user details
        const studentIds = attendance.map(a => a.student);
        const students = await User_model_1.default.find({ _id: { $in: studentIds } }).lean();
        // Send notification to each student
        await Promise.all(students.map(student => (0, sendNotification_1.sendNotification)({
            userId: student._id,
            title: `Feedback Requested`,
            message: `Please submit your feedback for the session: ${session.title}`,
            type: "FEEDBACK_REQUEST",
        })));
        return res.status(200).json({
            message: "Feedback request sent to all attending students.",
            count: students.length,
        });
    }
    catch (err) {
        console.error("Error requesting feedback:", err);
        return res.status(500).json({
            error: "Internal Server Error",
            message: err.message,
        });
    }
};
exports.requestSessionFeedback = requestSessionFeedback;
// Get all feedback for a session (instructor only)
const getSessionFeedback = async (req, res) => {
    try {
        const sessionId = Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId;
        const userId = req.user.id;
        // Get session and populate bootcamp
        const session = await Session_model_1.default.findById(sessionId).populate('bootcamp');
        if (!session) {
            return res.status(404).json({
                error: "Not Found",
                message: "Session not found"
            });
        }
        // Check if user is lead instructor
        const bootcamp = await Bootcamp_model_1.default.findById(session.bootcamp);
        const isLeadInstructor = bootcamp?.leadInstructor?.toString() === userId;
        // Check if user is helper with analytics permission
        let isAuthorizedHelper = false;
        if (!isLeadInstructor) {
            const helper = await BootcampHelper_model_1.default.findOne({
                bootcamp: session.bootcamp,
                user: userId
            });
            isAuthorizedHelper = helper?.permissions?.analytics === true;
        }
        if (!isLeadInstructor && !isAuthorizedHelper) {
            return res.status(403).json({
                error: "Forbidden",
                message: "You do not have permission to view feedback for this session"
            });
        }
        // Get all feedback for this session
        const feedbacks = await Feedback_model_1.default.find({ session: sessionId })
            .populate('student', 'firstName lastName email')
            .sort({ createdAt: -1 });
        // Calculate statistics
        const total = feedbacks.length;
        const averageRating = total > 0
            ? feedbacks.reduce((sum, f) => sum + f.rating, 0) / total
            : 0;
        const ratingDistribution = {
            5: feedbacks.filter(f => f.rating === 5).length,
            4: feedbacks.filter(f => f.rating === 4).length,
            3: feedbacks.filter(f => f.rating === 3).length,
            2: feedbacks.filter(f => f.rating === 2).length,
            1: feedbacks.filter(f => f.rating === 1).length,
        };
        return res.status(200).json({
            success: true,
            data: {
                feedbacks,
                stats: {
                    total,
                    averageRating: Math.round(averageRating * 10) / 10,
                    ratingDistribution
                }
            }
        });
    }
    catch (err) {
        console.error("Error getting session feedback:", err);
        return res.status(500).json({
            error: "Internal Server Error",
            message: err.message
        });
    }
};
exports.getSessionFeedback = getSessionFeedback;
const getFeedbackPerBootcampSchema = zod_1.default.object({
    bootcampId: zod_1.default.string().min(1, "Bootcamp ID is required")
});
const getFeedbackPerBootcamp = async (req, res) => {
    const parseResult = getFeedbackPerBootcampSchema.safeParse(req.params);
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(e => e.message).join(", ");
        return res.status(400).json({
            error: "Validation Error",
            message: errors
        });
    }
    try {
        const { bootcampId } = parseResult.data;
        const sessions = await Session_model_1.default.find({ bootcamp: bootcampId }).select("_id");
        if (sessions.length === 0)
            return res.status(200).json({
                message: "No sessions were found"
            });
        const sessionIds = sessions.map((session) => session._id);
        const feedbacks = await Feedback_model_1.default.find({ session: { $in: sessionIds } });
        if (feedbacks.length === 0)
            return res.status(200).json({
                message: "No feedbacks were found",
                feedbacks: []
            });
        res.status(200).json({
            message: "Feedbacks retrieved successfully",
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
exports.getFeedbackPerBootcamp = getFeedbackPerBootcamp;
const getFeedbackPerSessionSchema = zod_1.default.object({
    sessionId: zod_1.default.string().min(1, "Session ID is required")
});
const getFeedbackPerSession = async (req, res) => {
    const parseResult = getFeedbackPerSessionSchema.safeParse(req.params);
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(e => e.message).join(", ");
        return res.status(400).json({
            error: "Validation Error",
            message: errors
        });
    }
    try {
        const { sessionId } = parseResult.data;
        const feedbacks = await Feedback_model_1.default.find({ session: sessionId });
        if (feedbacks.length === 0)
            return res.status(200).json({
                message: "No feedbacks were found",
                feedbacks: []
            });
        res.status(200).json({
            message: "Feedbacks retrieved successfully",
            feedbacks
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Validation Error",
            message: err.message
        });
    }
};
exports.getFeedbackPerSession = getFeedbackPerSession;
const instructorFeedbackStats = async (req, res) => {
    const parseResult = getFeedbackPerBootcampSchema.safeParse(req.params);
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(e => e.message).join(", ");
        return res.status(400).json({
            error: "Validation Error",
            message: errors
        });
    }
    try {
        const { bootcampId } = parseResult.data;
        const sessions = await Session_model_1.default.find({ bootcamp: bootcampId }).select("_id");
        if (sessions.length === 0)
            return res.status(200).json({
                message: "No sessions were found"
            });
        const sessionIds = sessions.map((session) => session._id);
        const feedbacks = await Feedback_model_1.default.find({ session: { $in: sessionIds } });
        if (feedbacks.length === 0)
            return res.status(200).json({
                message: "No feedbacks were found",
                feedbacks: []
            });
        const averageRating = feedbacks.reduce((sum, feedback) => sum + feedback.rating, 0) / feedbacks.length;
        res.status(200).json({
            message: "Feedback stats retrieved successfully",
            averageRating,
            totalFeedbacks: feedbacks.length
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
            message: err.message
        });
    }
};
exports.instructorFeedbackStats = instructorFeedbackStats;
