"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const bootcamp_controller_1 = require("../controllers/bootcamp.controller");
const auth_1 = __importDefault(require("../middlewares/auth"));
const router = express_1.default.Router({ mergeParams: true });
/**
 * @swagger
 * /bootcamps:
 *   get:
 *     summary: Get all bootcamps for authenticated user
 *     description: Returns all bootcamps where user is lead instructor, helper, or enrolled student
 *     tags: [Bootcamps]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's bootcamps with roles
 */
router.get("/", auth_1.default, bootcamp_controller_1.getMyBootcamps);
/**
 * @swagger
 * /bootcamps/{bootcampId}/role:
 *   get:
 *     summary: Get user's role and permissions for a bootcamp
 *     description: Returns the user's role (lead_instructor, helper, or student) and permissions
 *     tags: [Bootcamps]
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
 *         description: User's role and permissions
 *       403:
 *         description: User does not have access to this bootcamp
 *       404:
 *         description: Bootcamp not found
 */
router.get("/:bootcampId/role", auth_1.default, bootcamp_controller_1.getMyBootcampRole);
/**
 * @swagger
 * /bootcamps/{bootcampId}:
 *   get:
 *     summary: Get bootcamp details for authenticated user
 *     description: Returns bootcamp details if user is lead instructor, helper, or enrolled student
 *     tags: [Bootcamps]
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
 *         description: Bootcamp details
 *       403:
 *         description: User does not have access to this bootcamp
 *       404:
 *         description: Bootcamp not found
 */
router.get("/:bootcampId", auth_1.default, bootcamp_controller_1.getBootcampById);
exports.default = router;
