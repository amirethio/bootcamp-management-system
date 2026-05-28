"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const instructor_controller_1 = require("../controllers/instructor.controller");
const auth_1 = __importDefault(require("../middlewares/auth"));
const checkLead_1 = require("../middlewares/checkLead");
/**
 * @swagger
 * tags:
 *   name: Instructor
 *   description: Instructor-related endpoints
 */
const router = express_1.default.Router({ mergeParams: true });
router.use(auth_1.default);
/**
 * @swagger
 * /instructor/bootcamps:
 *   get:
 *     summary: Get all bootcamps for the instructor
 *     tags: [Instructor]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of bootcamps
 */
/**
 * @swagger
 * /instructor/bootcamps/{id}:
 *   get:
 *     summary: Get a single bootcamp by ID
 *     tags: [Instructor]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Bootcamp ID
 *     responses:
 *       200:
 *         description: Bootcamp details
 */
// add  and update helper
/**
 * @swagger
 * /instructor/bootcamps/{id}/helpers:
 *   post:
 *     summary: Add or update a helper for a bootcamp
 *     tags: [Instructor]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Bootcamp ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               helperId:
 *                 type: string
 *               permissions:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Helper added/updated
 */
// list all helpers in the bootcamp
/**
 * @swagger
 * /instructor/bootcamps/{bootcampId}/helpers:
 *   get:
 *     summary: List all helpers in a bootcamp
 *     tags: [Instructor]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         schema:
 *           type: string
 *         required: true
 *         description: Bootcamp ID
 *     responses:
 *       200:
 *         description: List of helpers
 */
// get single helper data with permissio
/**
 * @swagger
 * /instructor/bootcamps/{bootcampId}/helpers/{helperId}:
 *   get:
 *     summary: Get single helper data with permissions
 *     tags: [Instructor]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         schema:
 *           type: string
 *         required: true
 *         description: Bootcamp ID
 *       - in: path
 *         name: helperId
 *         schema:
 *           type: string
 *         required: true
 *         description: Helper ID
 *     responses:
 *       200:
 *         description: Helper details
 */
// delete helpers of bootcamp
/**
 * @swagger
 * /instructor/bootcamps/{bootcampId}/helpers/{helperId}:
 *   delete:
 *     summary: Delete a helper from a bootcamp
 *     tags: [Instructor]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         schema:
 *           type: string
 *         required: true
 *         description: Bootcamp ID
 *       - in: path
 *         name: helperId
 *         schema:
 *           type: string
 *         required: true
 *         description: Helper ID
 *     responses:
 *       200:
 *         description: Helper deleted
 */
router.get("/", checkLead_1.checkLead, instructor_controller_1.getSingleBootcamp);
router.get("/helpers", checkLead_1.checkLead, instructor_controller_1.getAllHelpers);
router.post("/helpers", checkLead_1.checkLead, instructor_controller_1.addHelper);
router.put("/helpers", checkLead_1.checkLead, instructor_controller_1.updateHelper);
router.get("/helpers/:helperId", checkLead_1.checkLead, instructor_controller_1.getHelpersData);
router.delete("/helpers/:helperId", checkLead_1.checkLead, instructor_controller_1.deleteHelper);
exports.default = router;
