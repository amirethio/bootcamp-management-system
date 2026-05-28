"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const progress_controller_1 = require("../controllers/progress.controller");
const auth_1 = __importDefault(require("../middlewares/auth"));
const requirePermission_1 = require("../middlewares/requirePermission");
const router = express_1.default.Router({ mergeParams: true });
router.use(auth_1.default);
// create progress
router.post("/:groupId", progress_controller_1.createProgress);
// get progress detail
router.get("/:groupId/:progressId", (0, requirePermission_1.requirePermission)({ student: true }), progress_controller_1.getProgressDetail);
// listb/all weekly submission|using bootcamp
router.get("/groups", (0, requirePermission_1.requirePermission)({ student: true }), progress_controller_1.getAllWeekProgress);
// update progress detail
router.put("/:groupId/:progressId", progress_controller_1.updateProgressDetail);
// list missing groups
router.get("/:weekNumber/missing", (0, requirePermission_1.requirePermission)({ student: true }), progress_controller_1.getMissingGroup);
exports.default = router;
