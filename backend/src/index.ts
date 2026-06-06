import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { swaggerUi, swaggerSpecs } from "./swagger";
import authRoutes from "./routes/auth.routes";
import connectDB from "./db/db";
import userRoutes from "./routes/user.routes";
import resourceRoutes from "./routes/resource.routes";
import divisionRoutes from "./routes/division.routes";
import sessionRoutes from "./routes/session.routes";
import attendanceRoutes from "./routes/attendance.routes";
import adminBootcampRoutes from "./routes/adminBootcamp.routes";
import taskRoutes from "./routes/task.routes";
import studentTaskRoutes from "./routes/studentTask.routes";
import studentSubmissionRoutes from "./routes/studentSubmission.routes";
import instructorRoutes from "./routes/instructor.routes";
import groupsRoute from "./routes/groups.routes";
import progressRoutes from "./routes/progress.routes";
import gradingRoutes from "./routes/grading.routes";
import studentFeedbackRoutes from "./routes/studentFeedback.routes";
import instructorFeedbackRoutes from "./routes/instructorFeedback.routes";
import rosterRoutes from "./routes/roster.routes";
import notificationsRoutes from "./routes/notifications.routes";
import reportsRoutes from "./routes/reports.routes";
import protect from "./middlewares/auth";
import BootcampModel from "./models/Bootcamp.model";
import analyticsRoutes from "./routes/analytics.routes";
import publicUserRoutes from "./routes/publicUser.routes";
import bootcampRoutes from "./routes/bootcamp.routes";
import { errorHandler } from "./middlewares/errorHandler";

dotenv.config();
const app = express();
const port = parseInt(process.env.PORT || "5000", 10);
const corsOptions = {
  origin: [
    "http://localhost:3000",
    "https://crummy-trinity-entree.ngrok-free.dev",
  ],
};
app.use(function (req, res, next) {
console.log(req.method, req.url);

  next();
})
app.use(cors(corsOptions));
app.use(express.json());
app.use(errorHandler)
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

app.use("/api/auth", authRoutes);
app.use("/api/admin/users", userRoutes);
app.use("/api/admin/bootcamps", adminBootcampRoutes);
app.use("/api/admin/divisions", divisionRoutes);
app.use("/api/admin/reports", reportsRoutes);
app.use("/api/users", publicUserRoutes);

// Public divisions endpoint for all authenticated users
app.get("/api/divisions", protect, async (req: Request, res: Response) => {
  try {
    const Division = (await import("./models/Division.model")).default;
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

app.use("/api/bootcamps/:bootcampId/instructor", instructorRoutes);
app.use("/api/bootcamps/:bootcampId/groups", groupsRoute);
app.use("/api/bootcamps/:bootcampId/sessions", sessionRoutes);
app.use("/api/bootcamps/:bootcampId/students", rosterRoutes);
app.use("/api/bootcamps/:bootcampId/progress/", progressRoutes);
app.use("/api/bootcamps/:bootcampId/analytics", analyticsRoutes);
app.use("/api/bootcamps/:bootcampId/:sessionId/resources", resourceRoutes);
app.use("/api/bootcamps/:bootcampId/resources", resourceRoutes);
app.use("/api/bootcamps/:bootcampId/tasks", taskRoutes);
app.use("/api/bootcamps/:bootcampId/students", rosterRoutes);
app.use("/api/bootcamps/:bootcampId/analytics", analyticsRoutes);
app.use("/api/bootcamps", bootcampRoutes);

app.use("/api/student/tasks", studentTaskRoutes);
app.use("/api/student/submissions", studentSubmissionRoutes);
app.use("/api/instructor/bootcamps/:bootcampId/submissions/", gradingRoutes);
app.use("/api/instructor/bootcamps/:bootcampId/", instructorFeedbackRoutes);
app.use("/api/student/sessions", studentFeedbackRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/bootcamps", bootcampRoutes);

app.use("/api/attendance", attendanceRoutes);

// app.use(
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

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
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


const startServer = async () => {
  try {
    await connectDB();
  } catch (error) {
    console.warn(
      "Failed to connect to MongoDB. Server is starting in degraded mode.",
    );
  }

  app.listen(port, "0.0.0.0", () => {
    console.log("Server is running on port: " + port);
    console.log("Access locally: http://localhost:" + port);
    console.log("Access on network: http://<YOUR_IP>:" + port);
  });
};

startServer();