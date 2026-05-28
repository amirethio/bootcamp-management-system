"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const studentSubmission_controller_js_1 = require("../controllers/studentSubmission.controller.js");
const auth_js_1 = __importDefault(require("../middlewares/auth.js"));
const checkRole_js_1 = require("../middlewares/checkRole.js");
const multer_config_1 = __importDefault(require("../utils/multer.config"));
const router = express_1.default.Router({ mergeParams: true });
/**
 * @swagger
 * /student/submissions:
 *   get:
 *     summary: Get all submissions by the authenticated student
 *     tags: [Student Submissions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of personal submissions
 *       401:
 *         description: Unauthorized
 */
router.get('/', auth_js_1.default, (0, checkRole_js_1.restrictTo)("Student"), studentSubmission_controller_js_1.getPersonalSubmissions);
/**
 * @swagger
 * /student/submissions/{submissionId}:
 *   put:
 *     summary: Update a submission (resubmit work)
 *     tags: [Student Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: submissionId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the submission
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Submission updated successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Submission not found
 */
router.put('/:submissionId', auth_js_1.default, (0, checkRole_js_1.restrictTo)("Student"), multer_config_1.default.single('file'), studentSubmission_controller_js_1.updateSubmission);
/**
 * @swagger
 * /student/submissions/{submissionId}:
 *   get:
 *     summary: Get the grade for a specific submission
 *     tags: [Student Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: submissionId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the submission
 *     responses:
 *       200:
 *         description: Submission grade details
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Submission not found
 */
router.get('/:submissionId', auth_js_1.default, (0, checkRole_js_1.restrictTo)("Student"), studentSubmission_controller_js_1.getSubmissionGrade);
exports.default = router;
