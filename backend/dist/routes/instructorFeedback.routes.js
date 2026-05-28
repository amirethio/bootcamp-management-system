"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../middlewares/auth"));
const checkInstructor_1 = require("../middlewares/checkInstructor");
const instructorFeedback_controller_1 = require("../controllers/instructorFeedback.controller");
const router = express_1.default.Router({ mergeParams: true });
/**
 * @swagger
 * /instructor/bootcamps/{bootcampId}/sessions/{sessionId}/request-feedback:
 *   post:
 *     summary: Request feedback from students for a session
 *     tags: [Instructor Feedback]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: The bootcamp ID
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *         description: The session ID
 *     responses:
 *       200:
 *         description: Feedback request sent to students
 *       400:
 *         description: Validation error
 *       404:
 *         description: Session not found in this bootcamp
 *       500:
 *         description: Internal server error
 */
router.post('/sessions/:sessionId/request-feedback', auth_1.default, checkInstructor_1.checkInstructor, instructorFeedback_controller_1.requestSessionFeedback);
/**
 * @swagger
 * /instructor/bootcamps/{bootcampId}/feedback:
 *   get:
 *     summary: Get feedback for a bootcamp
 *     tags: [Instructor Feedback]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: The bootcamp ID
 *     responses:
 *       200:
 *         description: Feedback for the bootcamp retrieved successfully
 *       403:
 *         description: Forbidden
 *       500:
 *         description: Internal server error
 */
router.get("/feedback", auth_1.default, checkInstructor_1.checkInstructor, instructorFeedback_controller_1.getFeedbackPerBootcamp);
/**
 * @swagger
 * /instructor/bootcamps/{bootcampId}/sessions/{sessionId}/feedback:
 *   get:
 *     summary: Get feedback for a specific session
 *     tags: [Instructor Feedback]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: The bootcamp ID
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *         description: The session ID
 *     responses:
 *       200:
 *         description: Feedback for the session retrieved successfully
 *       403:
 *         description: Forbidden
 *       500:
 *         description: Internal server error
 */
router.get("/sessions/:sessionId/feedback", auth_1.default, checkInstructor_1.checkInstructor, instructorFeedback_controller_1.getFeedbackPerSession);
/**
 * @swagger
 * /instructor/bootcamps/{bootcampId}/feedback/stats:
 *   get:
 *     summary: Get instructor feedback statistics for a bootcamp
 *     tags: [Instructor Feedback]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: The bootcamp ID
 *     responses:
 *       200:
 *         description: Feedback statistics retrieved successfully
 *       403:
 *         description: Forbidden
 *       500:
 *         description: Internal server error
 */
router.get("/feedback/stats", auth_1.default, checkInstructor_1.checkInstructor, instructorFeedback_controller_1.instructorFeedbackStats);
exports.default = router;
