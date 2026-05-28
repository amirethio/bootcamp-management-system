"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const reports_controller_1 = require("../controllers/reports.controller");
const auth_1 = __importDefault(require("../middlewares/auth"));
const checkRole_1 = require("../middlewares/checkRole");
/**
 * @swagger
 * tags:
 *   name: Reports
 *   description: Admin reports and analytics
 */
/**
 * @swagger
 * /admin/reports/overview:
 *   get:
 *     summary: Get system-wide statistics
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: System overview statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     bootcamps:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: number
 *                         active:
 *                           type: number
 *                         inactive:
 *                           type: number
 *                     students:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: number
 *                         active:
 *                           type: number
 *                         enrolled:
 *                           type: number
 *                     sessions:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: number
 *                         completed:
 *                           type: number
 *                         scheduled:
 *                           type: number
 *                     divisions:
 *                       type: number
 *                     instructors:
 *                       type: number
 */
const router = (0, express_1.Router)();
// Protect all routes and restrict to Admin only
router.use(auth_1.default, (0, checkRole_1.restrictTo)("Admin"));
router.get("/overview", reports_controller_1.getSystemOverview);
exports.default = router;
