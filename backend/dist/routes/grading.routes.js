"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../middlewares/auth"));
const requirePermission_1 = require("../middlewares/requirePermission");
const grading_controller_1 = require("../controllers/grading.controller");
/**
 * @swagger
 * tags:
 *   name: Grading
 *   description: Endpoints for grading student submissions
 */
const router = express_1.default.Router({ mergeParams: true });
/**
 * @swagger
 * /instructor/bootcamps/{bootcampId}/submissions/pending:
 *   get:
 *     summary: Get all pending submissions for a bootcamp
 *     tags: [Grading]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: Bootcamp ID
 *     responses:
 *       200:
 *         description: List of pending submissions
 *       401:
 *         description: Unauthorized
 */
router.get('/pending', auth_1.default, (0, requirePermission_1.requirePermission)("tasks"), grading_controller_1.pendingSubmissions);
/**
 * @swagger
 * /instructor/bootcamps/{bootcampId}/submissions/{submissionId}:
 *   get:
 *     summary: Get a specific student submission
 *     tags: [Grading]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: Bootcamp ID
 *       - in: path
 *         name: submissionId
 *         schema:
 *           type: string
 *         required: true
 *         description: The ID of the submission
 *     responses:
 *       200:
 *         description: Submission details
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Submission not found
 */
router.get('/:submissionId', auth_1.default, (0, requirePermission_1.requirePermission)("tasks"), grading_controller_1.getStudentSubmission);
/**
 * @swagger
 * /instructor/bootcamps/{bootcampId}/submissions/{submissionId}/grade:
 *   post:
 *     summary: Grade a student submission
 *     tags: [Grading]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: Bootcamp ID
 *       - in: path
 *         name: submissionId
 *         schema:
 *           type: string
 *         required: true
 *         description: The ID of the submission
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               score:
 *                 type: number
 *               instructorFeedback:
 *                 type: string
 *     responses:
 *       200:
 *         description: Submission graded successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Submission not found
 */
router.post('/:submissionId/grade', auth_1.default, (0, requirePermission_1.requirePermission)("tasks"), grading_controller_1.gradeSubmission);
/**
 * @swagger
 * /instructor/bootcamps/{bootcampId}/submissions/{submissionId}/return:
 *   patch:
 *     summary: Return a submission for resubmission
 *     tags: [Grading]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: Bootcamp ID
 *       - in: path
 *         name: submissionId
 *         schema:
 *           type: string
 *         required: true
 *         description: The ID of the submission
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               instructorFeedback:
 *                 type: string
 *     responses:
 *       200:
 *         description: Submission returned for resubmission
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Submission not found
 */
router.patch('/:submissionId/return', auth_1.default, (0, requirePermission_1.requirePermission)("tasks"), grading_controller_1.returnForReSubmission);
// TODO: implement a route to accept late submissions
exports.default = router;
