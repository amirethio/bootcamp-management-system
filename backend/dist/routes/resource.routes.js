"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const resource_controller_1 = require("../controllers/resource.controller");
const multer_config_1 = __importDefault(require("../utils/multer.config"));
const auth_1 = __importDefault(require("../middlewares/auth"));
const checkInstructor_1 = require("../middlewares/checkInstructor");
const checkRole_1 = require("../middlewares/checkRole");
const router = express_1.default.Router({ mergeParams: true });
/**
 * @swagger
 * tags:
 *   name: Resources
 *   description: Resource management endpoints
 */
/**
 * @swagger
 * /bootcamps/{bootcampId}/resources:
 *   get:
 *     summary: Get all resources for a bootcamp
 *     tags: [Resources]
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: The bootcamp ID
 *     responses:
 *       200:
 *         description: List of resources
 *   post:
 *     summary: Create a new resource for a bootcamp
 *     tags: [Resources]
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: The bootcamp ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [PDF, Image, ZIP, Link]
 *               url:
 *                 type: string
 *                 description: Required if no file is uploaded
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: File to upload (PDF, JPG, PNG, ZIP)
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [PDF, Image, ZIP, Link]
 *               url:
 *                 type: string
 *                 description: Required if no file is uploaded
 *     responses:
 *       201:
 *         description: Resource created
 */
/**
 * @swagger
 * /bootcamps/{bootcampId}/resources/{resourceId}/download:
 *   get:
 *     summary: Download a resource by ID for a bootcamp
 *     tags: [Resources]
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: The bootcamp ID
 *       - in: path
 *         name: resourceId
 *         required: true
 *         schema:
 *           type: string
 *         description: The resource ID
 *     responses:
 *       200:
 *         description: Resource file or Cloudinary URL
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 url:
 *                   type: string
 *                   description: Cloudinary or external URL (if not local file)
 *                 downloadCount:
 *                   type: integer
 *                   description: Number of times downloaded
 *           application/octet-stream:
 *             schema:
 *               type: string
 *               format: binary
 */
/**
 * @swagger
 * /bootcamps/{bootcampId}/resources/{resourceId}:
 *   get:
 *     summary: Get a resource by ID
 *     tags: [Resources]
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: The bootcamp ID
 *       - in: path
 *         name: resourceId
 *         required: true
 *         schema:
 *           type: string
 *         description: The resource ID
 *     responses:
 *       200:
 *         description: Resource details
 *   delete:
 *     summary: Delete a resource by ID for a bootcamp
 *     tags: [Resources]
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: The bootcamp ID
 *       - in: path
 *         name: resourceId
 *         required: true
 *         schema:
 *           type: string
 *         description: The resource ID
 *     responses:
 *       200:
 *         description: Resource deleted
 *   put:
 *     summary: Update resource metadata
 *     tags: [Resources]
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: The bootcamp ID
 *       - in: path
 *         name: resourceId
 *         required: true
 *         schema:
 *           type: string
 *         description: The resource ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [PDF, Image, ZIP, Link]
 *               url:
 *                 type: string
 *     responses:
 *       200:
 *         description: Resource updated
 */
router.post("/", auth_1.default, checkInstructor_1.checkInstructor, multer_config_1.default.single("file"), resource_controller_1.createResource);
router.get("/", auth_1.default, resource_controller_1.getResources);
router.get("/:resourceId", auth_1.default, resource_controller_1.getResourceById);
router.get("/:resourceId/download", auth_1.default, (0, checkRole_1.restrictTo)("Student"), resource_controller_1.downloadResource);
router.delete("/:resourceId", auth_1.default, checkInstructor_1.checkInstructor, resource_controller_1.deleteResource);
router.put("/:resourceId", auth_1.default, checkInstructor_1.checkInstructor, resource_controller_1.updateResourceMetaData);
exports.default = router;
