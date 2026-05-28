"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const session_controller_1 = require("../controllers/session.controller");
const auth_1 = __importDefault(require("../middlewares/auth"));
const checkLead_1 = require("../middlewares/checkLead");
const requirePermission_1 = require("../middlewares/requirePermission");
const router = express_1.default.Router({ mergeParams: true });
/**
 * @swagger
 * tags:
 *   name: Sessions
 *   description: Session management endpoints
 */
/**
 * @swagger
 * /bootcamps/{bootcampId}/sessions:
 *   get:
 *     summary: List all sessions
 *     tags: [Sessions]
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: Bootcamp ID
 *     responses:
 *       200:
 *         description: List of sessions
 */
/**
 * @swagger
 * /bootcamps/{bootcampId}/sessions:
 *   post:
 *     summary: Create a new session
 *     tags: [Sessions]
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
 *       201:
 *         description: Session created
 */
/**
 * @swagger
 * /bootcamps/{bootcampId}/sessions/{id}:
 *   get:
 *     summary: Get session by ID
 *     tags: [Sessions]
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: Bootcamp ID
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Session ID
 *     responses:
 *       200:
 *         description: Session data
 *   patch:
 *     summary: Update session by ID
 *     tags: [Sessions]
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: Bootcamp ID
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Session ID
 *     responses:
 *       200:
 *         description: Session updated
 *   delete:
 *     summary: Delete session by ID
 *     tags: [Sessions]
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: Bootcamp ID
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Session ID
 *     responses:
 *       200:
 *         description: Session deleted
 *
 * /bootcamps/{bootcampId}/sessions/{id}/cancel:
 *   patch:
 *     summary: Cancel a session by ID
 *     tags: [Sessions]
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: Bootcamp ID
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The session ID
 *     responses:
 *       200:
 *         description: Session cancelled
 *       404:
 *         description: Session not found
 */
// authenticated only
router.use(auth_1.default);
router.post("/", (0, requirePermission_1.requirePermission)("sessions"), session_controller_1.createSession);
router.get("/:sessionId", (0, requirePermission_1.requirePermission)({ permission: "sessions", student: true }), session_controller_1.getSingleSession);
router.get("/", (0, requirePermission_1.requirePermission)("sessions", true), session_controller_1.getBootcampSessions);
router.patch("/:sessionId", (0, requirePermission_1.requirePermission)("sessions"), session_controller_1.updateSession);
router.patch("/:sessionId/cancel", (0, requirePermission_1.requirePermission)("sessions"), session_controller_1.cancelSession);
router.patch("/:sessionId/start", (0, requirePermission_1.requirePermission)("sessions"), session_controller_1.startSession);
router.patch("/:sessionId/end", (0, requirePermission_1.requirePermission)("sessions"), session_controller_1.endSession);
router.delete("/:sessionId", checkLead_1.checkLead, session_controller_1.deleteSession);
// we should implement this for admin to see all seassions
// router.get("/", getSeassions);
// - send reminder not implementd
// - venue not implemented
exports.default = router;
