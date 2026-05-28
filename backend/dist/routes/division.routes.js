"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const division_controller_1 = require("../controllers/division.controller");
const checkRole_1 = require("../middlewares/checkRole");
const auth_1 = __importDefault(require("../middlewares/auth"));
/**
 * @swagger
 * tags:
 *   name: Division
 *   description: Division management
 */
/**
 * @swagger
 * /admin/divisions:
 *   post:
 *     summary: Create a new division
 *     tags: [Division]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Division created
 *       400:
 *         description: Validation error
 *       409:
 *         description: Division already exists
 */
/**
 * @swagger
 * /admin/divisions:
 *   get:
 *     summary: List all divisions
 *     tags: [Division]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of divisions
 */
/**
 * @swagger
 * /admin/divisions/{id}:
 *   get:
 *     summary: Get division details
 *     tags: [Division]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Division ID
 *     responses:
 *       200:
 *         description: Division details
 *       400:
 *         description: Invalid division id
 *       404:
 *         description: Division not found
 */
/**
 * @swagger
 * /admin/divisions/{id}:
 *   put:
 *     summary: Update a division
 *     tags: [Division]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Division ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Division updated
 *       400:
 *         description: Invalid division id or validation error
 *       404:
 *         description: Division not found
 *       409:
 *         description: Division already exists
 */
/**
 * @swagger
 * /admin/divisions/{id}/statistics:
 *   get:
 *     summary: Get division statistics
 *     tags: [Division]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Division ID
 *     responses:
 *       200:
 *         description: Division statistics
 *       400:
 *         description: Invalid division id
 *       404:
 *         description: Division not found
 */
/**
 * @swagger
 * /admin/divisions/{id}:
 *   delete:
 *     summary: Delete a division
 *     tags: [Division]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Division ID
 *     responses:
 *       200:
 *         description: Division deleted
 *       400:
 *         description: Invalid division id
 *       404:
 *         description: Division not found
 */
const router = (0, express_1.Router)();
router.use(auth_1.default);
router.post("/", (0, checkRole_1.restrictTo)("Admin"), division_controller_1.createDivisionHandler);
router.get("/", (0, checkRole_1.restrictTo)("Admin"), division_controller_1.listDivisions);
router.put("/:id", (0, checkRole_1.restrictTo)("Admin"), division_controller_1.updateDivisionHandler);
router.get("/:id", (0, checkRole_1.restrictTo)("Admin"), division_controller_1.getDivisionDetail);
router.get("/:id/statistics", (0, checkRole_1.restrictTo)("Admin"), division_controller_1.getDivisionStatisticsHandler);
router.delete("/:id", (0, checkRole_1.restrictTo)("Admin"), division_controller_1.deleteDivisionHandler);
router.patch("/:id/reactivate", (0, checkRole_1.restrictTo)("Admin"), division_controller_1.reactivateDivisionHandler);
exports.default = router;
