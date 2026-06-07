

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

router.use("/api/auth", authRoutes);
router.use("/api/admin/users", userRoutes);
router.use("/api/admin/bootcamps", adminBootcampRoutes);
router.use("/api/admin/divisions", divisionRoutes);
router.use("/api/admin/reports", reportsRoutes);
router.use("/api/users", publicUserRoutes);

// Public divisions endpoint for all authenticated users
router.get("/api/divisions", protect, async (req: Request, res: Response) => {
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

router.use("/api/bootcamps/:bootcampId/instructor", instructorRoutes);
router.use("/api/bootcamps/:bootcampId/groups", groupsRoute);
router.use("/api/bootcamps/:bootcampId/sessions", sessionRoutes);
router.use("/api/bootcamps/:bootcampId/students", rosterRoutes);
router.use("/api/bootcamps/:bootcampId/progress/", progressRoutes);
router.use("/api/bootcamps/:bootcampId/analytics", analyticsRoutes);
router.use("/api/bootcamps/:bootcampId/:sessionId/resources", resourceRoutes);
router.use("/api/bootcamps/:bootcampId/resources", resourceRoutes);
router.use("/api/bootcamps/:bootcampId/tasks", taskRoutes);
router.use("/api/bootcamps/:bootcampId/students", rosterRoutes);
router.use("/api/bootcamps/:bootcampId/analytics", analyticsRoutes);
router.use("/api/bootcamps", bootcampRoutes);

router.use("/api/student/tasks", studentTaskRoutes);
router.use("/api/student/submissions", studentSubmissionRoutes);
router.use("/api/instructor/bootcamps/:bootcampId/submissions/", gradingRoutes);
router.use("/api/instructor/bootcamps/:bootcampId/", instructorFeedbackRoutes);
router.use("/api/student/sessions", studentFeedbackRoutes);
router.use("/api/notifications", notificationsRoutes);
router.use("/api/bootcamps", bootcampRoutes);

router.use("/api/attendance", attendanceRoutes);

// router.use(
//   "/api/bootcamps/:bootcampId/permissions",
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