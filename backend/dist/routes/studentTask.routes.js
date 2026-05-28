"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const checkRole_js_1 = require("../middlewares/checkRole.js");
const studentTask_controller_js_1 = require("../controllers/studentTask.controller.js");
const multer_config_js_1 = __importDefault(require("../utils/multer.config.js"));
const auth_1 = __importDefault(require("../middlewares/auth"));
const router = express_1.default.Router({ mergeParams: true });
/**
 * @swagger
 * /student/tasks:
 *   get:
 *     summary: Get all assigned tasks for the authenticated student
 *     tags: [Student Tasks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of assigned tasks
 *       401:
 *         description: Unauthorized
 */
router.get('/', auth_1.default, (0, checkRole_js_1.restrictTo)("Student"), studentTask_controller_js_1.getAssignedTasks);
/**
 * @swagger
 * /student/tasks/{taskId}:
 *   get:
 *     summary: Get details of a specific task assigned to the student
 *     tags: [Student Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the task
 *     responses:
 *       200:
 *         description: Task details
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Task not found
 */
router.get('/:taskId', auth_1.default, (0, checkRole_js_1.restrictTo)("Student"), studentTask_controller_js_1.getTaskDetail);
/**
 * @swagger
 * /student/tasks/{taskId}/submit:
 *   post:
 *     summary: Submit a task as a student
 *     tags: [Student Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the task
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
 *         description: Task submitted successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Task not found
 */
router.post('/:taskId/submit', auth_1.default, (0, checkRole_js_1.restrictTo)("Student"), multer_config_js_1.default.single('file'), studentTask_controller_js_1.submitTask);
exports.default = router;
