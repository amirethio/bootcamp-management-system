

import express, { Request, Response, NextFunction } from "express";
import { swaggerUi, swaggerSpecs } from "./../swagger";
import authRoutes from "./auth.routes";
import userRoutes from "./user.routes";
import resourceRoutes from "./resource.routes";
import divisionRoutes from "./division.routes";
import sessionRoutes from "./session.routes";
import attendanceRoutes from "./attendance.routes";
import adminBootcampRoutes from "./adminBootcamp.routes";
import taskRoutes from "./task.routes";
import studentTaskRoutes from "./studentTask.routes";
import studentSubmissionRoutes from "./studentSubmission.routes";
import instructorRoutes from "./instructor.routes";
import groupsRoute from "./groups.routes";
import progressRoutes from "./progress.routes";
import gradingRoutes from "./grading.routes";
import studentFeedbackRoutes from "./studentFeedback.routes";
import instructorFeedbackRoutes from "./instructorFeedback.routes";
import rosterRoutes from "./roster.routes";
import notificationsRoutes from "./notifications.routes";
import reportsRoutes from "./reports.routes";
import protect from "./../middlewares/auth";
import BootcampModel from "./../models/Bootcamp.model";
import analyticsRoutes from "./analytics.routes";
import publicUserRoutes from "./publicUser.routes";
import bootcampRoutes from "./bootcamp.routes";
import { errorHandler } from "./../middlewares/errorHandler";


const router = express.Router();

router.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

router.use("/admin/users", userRoutes);
router.use("/admin/bootcamps", adminBootcampRoutes);
router.use("/admin/divisions", divisionRoutes);
router.use("/admin/reports", reportsRoutes);

router.use("/users", publicUserRoutes);
router.use("/auth", authRoutes);

// Public divisions endpoint for all authenticated users
router.get("/divisions", protect, async (req: Request, res: Response) => {
  try {
    const Division = (await import("./../models/Division.model")).default;
    const divisions = await Division.find({ isDeleted: false })
      .sort({ name: 1 })
      .lean();
    res.json({
      success: true,
      data: divisions,
      message: "Divisions fetched successfully.",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch divisions",
    });
  }
});

router.use("/bootcamps/:bootcampId/instructor", instructorRoutes);
router.use("/bootcamps/:bootcampId/groups", groupsRoute);
router.use("/bootcamps/:bootcampId/sessions", sessionRoutes);
router.use("/bootcamps/:bootcampId/students", rosterRoutes);
router.use("/bootcamps/:bootcampId/progress/", progressRoutes);
router.use("/bootcamps/:bootcampId/analytics", analyticsRoutes);
router.use("/bootcamps/:bootcampId/:sessionId/resources", resourceRoutes);
router.use("/bootcamps/:bootcampId/resources", resourceRoutes);
router.use("/bootcamps/:bootcampId/tasks", taskRoutes);
router.use("/bootcamps/:bootcampId/students", rosterRoutes);
router.use("/bootcamps/:bootcampId/analytics", analyticsRoutes);
router.use("/bootcamps", bootcampRoutes);

router.use("/student/tasks", studentTaskRoutes);
router.use("/student/submissions", studentSubmissionRoutes);
router.use("/instructor/bootcamps/:bootcampId/submissions/", gradingRoutes);
router.use("/instructor/bootcamps/:bootcampId/", instructorFeedbackRoutes);
router.use("/student/sessions", studentFeedbackRoutes);
router.use("/notifications", notificationsRoutes);
router.use("/bootcamps", bootcampRoutes);

router.use("/attendance", attendanceRoutes);

// router.use(
//   "/bootcamps/:bootcampId/permissions",
//   protect,
//   async (req: Request, res: Response, next: NextFunction) => {
//     const { bootcampId } = req.params;
//     const userId = req.user.id;

//     try {
//       const bootcamp = await BootcampModel.findById(bootcampId);
//       const isLeadInstructor = bootcamp.leadInstructor.toString() === userId;

//       res.json({
//         isLeadInstructor,
//       });
//     } catch (err) {
//       console.error(err);
//       return res.status(500).json({
//         error: "Internal Server Error",
//         message: err.message,
//       });
//     }
//   },
// );

router.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  let message = "Internal server error.";
  if (err) {
    if (typeof err === "string") message = err;
    else if (err.message) message = err.message;
    else if (err instanceof Error) message = err.message;
  }
  res.status(err.status || 500).json({
    error: err.name || "Server Error",
    message,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
});

export default router;