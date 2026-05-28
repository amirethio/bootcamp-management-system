"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const groups_controller_1 = require("../controllers/groups.controller");
const auth_1 = __importDefault(require("../middlewares/auth"));
const requirePermission_1 = require("../middlewares/requirePermission");
const checkLead_1 = require("../middlewares/checkLead");
const checkStudents_1 = require("../middlewares/checkStudents");
const router = express_1.default.Router({ mergeParams: true });
/**
 * @swagger
 * tags:
 *   name: Group
 *   description: Group management
 */
/**
 * @swagger
 * /bootcamps/groups/{bootcampId}:
 *   post:
 *     summary: Create a new Group
 *     tags: [Group]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bootcampId
 *         required: true
 *         schema:
 *           type: string
 *         description: Bootcamp ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *             properties:
 *               name:
 *                 type: string
 *                 example: Alpha Team
 *               description:
 *                 type: string
 *                 example: Example description
 *     responses:
 *       201:
 *         description: Group created successfully
 *       400:
 *         description: Validation error
 *       500:
 *         description: Server error
 */
/**
 * @swagger
 * /bootcamps/groups/{bootcampId}/{groupId}/members:
 *   post:
 *     summary: Add members to a group
 *     tags: [Group]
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
 *         name: groupId
 *         required: true
 *         schema:
 *           type: string
 *         description: Group ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - members
 *             properties:
 *               members:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of user IDs to add to group
 *     responses:
 *       200:
 *         description: Members added successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Group not found
 */
/**
 * @swagger
 * /bootcamps/groups/{bootcampId}/{groupId}/members/{studentId}:
 *   delete:
 *     summary: Remove a student from a group
 *     tags: [Group]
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
 *         name: groupId
 *         required: true
 *         schema:
 *           type: string
 *         description: Group ID
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Student (User) ID to remove
 *     responses:
 *       200:
 *         description: Student removed successfully
 *       404:
 *         description: Group or user not found
 *       500:
 *         description: Internal server error
 */
/**
 * @swagger
 * /bootcamps/groups/{bootcampId}/me:
 *   get:
 *     summary: Get logged-in user's group in a bootcamp
 *     tags: [Group]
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
 *         description: User group fetched successfully
 *       404:
 *         description: User is not assigned to any group
 *       500:
 *         description: Internal server error
 */
/**
 * @swagger
 * /bootcamps/groups/{bootcampId}/{groupId}:
 *   delete:
 *     summary: Delete a group and all its members
 *     tags: [Group]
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
 *         name: groupId
 *         required: true
 *         schema:
 *           type: string
 *         description: Group ID
 *     responses:
 *       200:
 *         description: Group and members deleted successfully
 *       404:
 *         description: Group not found
 *       500:
 *         description: Internal server error
 */
/**
 * @swagger
 * /bootcamps/groups/{bootcampId}/:
 *   get:
 *     summary: Get all groups in a bootcamp
 *     tags: [Group]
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
 *         description: Groups fetched successfully
 *       500:
 *         description: Internal server error
 */
/**
 * @swagger
 * /bootcamps/groups/{bootcampId}/{groupId}:
 *   get:
 *     summary: Get group details with members
 *     tags: [Group]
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
 *         name: groupId
 *         required: true
 *         schema:
 *           type: string
 *         description: Group ID
 *     responses:
 *       200:
 *         description: Group details fetched successfully
 *       404:
 *         description: Group not found
 *       500:
 *         description: Internal server error
 */
/**
 * @swagger
 * /bootcamps/groups/{bootcampId}/{groupId}:
 *   put:
 *     summary: Update a group
 *     tags: [Group]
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
 *         name: groupId
 *         required: true
 *         schema:
 *           type: string
 *         description: Group ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               mentor:
 *                 type: string
 *     responses:
 *       200:
 *         description: Group updated successfully
 *       404:
 *         description: Group not found
 *       500:
 *         description: Internal server error
 */
router.use(auth_1.default); //auth user only
// Get my group
router.get("/me", checkStudents_1.checkStudent, groups_controller_1.getMyGroup);
// Get available students (not in any group)
router.get("/available-students", (0, requirePermission_1.requirePermission)("groups"), groups_controller_1.getAvailableStudents);
// Create group
router.post("/", (0, requirePermission_1.requirePermission)("groups"), groups_controller_1.createGroup);
// List groups in a bootcamp
router.get("/", (0, requirePermission_1.requirePermission)({ permission: "groups", student: true }), groups_controller_1.getAllGroups);
// Get single group (with members)
router.get("/:groupId", (0, requirePermission_1.requirePermission)({ permission: "groups", student: true }), groups_controller_1.getGroupDetails);
// Update group
router.put("/:groupId", (0, requirePermission_1.requirePermission)("groups"), groups_controller_1.updateGroup);
// Delete group
router.delete("/:groupId", checkLead_1.checkLead, groups_controller_1.deleteGroup);
// Add members bulk/single
router.post("/:groupId/members", (0, requirePermission_1.requirePermission)("groups"), groups_controller_1.addGroupMembers);
// Remove single member
router.delete("/:groupId/members/:studentId", (0, requirePermission_1.requirePermission)("groups"), groups_controller_1.removeStudent);
exports.default = router;
