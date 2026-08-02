import express from "express";
import {
  createProgress,
  getProgressDetail,
  getAllWeekProgress,
  updateProgressDetail,
  getMissingGroup,
} from "../controllers/progress.controller";
import protect from "../middlewares/auth";
import { requirePermission } from "../middlewares/requirePermission";
import { tr } from "zod/v4/locales";

const router = express.Router({ mergeParams: true });

router.use(protect);
// create progress
router.post("/:groupId", createProgress);

// get progress detail
router.get(
  "/:groupId/:progressId",
  requirePermission({ student: true }),
  getProgressDetail,
);

// listb/all weekly submission|using bootcamp
router.get("/groups", requirePermission({ student: true }), getAllWeekProgress);

// update progress detail
router.put("/:groupId/:progressId", updateProgressDetail);

// list missing groups
router.get("/:weekNumber/missing", requirePermission({ student: true }), getMissingGroup);

export default router;
