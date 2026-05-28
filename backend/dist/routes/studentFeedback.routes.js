"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const studentFeedback_controller_1 = require("../controllers/studentFeedback.controller");
const auth_1 = __importDefault(require("../middlewares/auth"));
const router = express_1.default.Router();
/**
 * @swagger
 * /student/sessions/feedback-pending:
 *   get:
 *     summary: Get sessions awaiting feedback from the student
 *     tags: [Student Feedback]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sessions awaiting feedback retrieved successfully
 *       500:
 *         description: Internal server error
 */
router.get('/feedback-pending', auth_1.default, studentFeedback_controller_1.getFeedbackAwaitingSessions);
/**
 * @swagger
 * /student/sessions/{sessionId}/feedback:
 *   post:
 *     summary: Submit feedback for a session
 *     tags: [Student Feedback]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *         description: The session ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               comment:
 *                 type: string
 *     responses:
 *       200:
 *         description: Feedback submitted successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Session not found
 *       500:
 *         description: Internal server error
 */
router.post('/:sessionId/feedback', auth_1.default, studentFeedback_controller_1.submitSessionFeedback);
/**
 * @swagger
 * /student/sessions/{sessionId}/feedback/my:
 *   get:
 *     summary: Get student's own feedback submission for a session
 *     tags: [Student Feedback]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *         description: The session ID
 *     responses:
 *       200:
 *         description: Feedback retrieved successfully
 *       404:
 *         description: Feedback not found
 *       500:
 *         description: Internal server error
 */
router.get('/:sessionId/feedback/my', auth_1.default, studentFeedback_controller_1.getOwnFeedbackSubmissions);
/**
 * @swagger
 * /student/sessions/{sessionId}/feedback:
 *   put:
 *     summary: Update feedback for a session
 *     tags: [Student Feedback]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *         description: The session ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               comment:
 *                 type: string
 *     responses:
 *       200:
 *         description: Feedback updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Feedback or session not found
 *       500:
 *         description: Internal server error
 */
router.put('/:sessionId/feedback', auth_1.default, studentFeedback_controller_1.updateSessionFeedback);
exports.default = router;
