import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { swaggerUi, swaggerSpecs } from "./swagger.js";
import { networkInterfaces } from "node:os";
import authRoutes from "./routes/auth.routes.js";
import connectDB from "./db/db.js";
import userRoutes from "./routes/user.routes.js";
import resourceRoutes from "./routes/resource.routes.js";
import divisionRoutes from "./routes/division.routes.js";
import sessionRoutes from "./routes/session.routes.js";
import attendanceRoutes from "./routes/attendance.routes.js";
import adminBootcampRoutes from "./routes/adminBootcamp.routes.js";
import taskRoutes from "./routes/task.routes.js";
import studentTaskRoutes from "./routes/studentTask.routes.js";
import studentSubmissionRoutes from "./routes/studentSubmission.routes.js";
import instructorRoutes from "./routes/instructor.routes.js";
import groupsRoute from "./routes/groups.routes.js";
import progressRoutes from "./routes/progress.routes.js";
import gradingRoutes from "./routes/grading.routes.js";
import studentFeedbackRoutes from "./routes/studentFeedback.routes.js";
import instructorFeedbackRoutes from "./routes/instructorFeedback.routes.js";
import rosterRoutes from "./routes/roster.routes.js";
import notificationsRoutes from "./routes/notifications.routes.js";
import reportsRoutes from "./routes/reports.routes.js";
import protect from "./middlewares/auth.js";
import BootcampModel from "./models/Bootcamp.model.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import publicUserRoutes from "./routes/publicUser.routes.js";
import bootcampRoutes from "./routes/bootcamp.routes.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const corsOptions = {
  origin: [
    "http://localhost:3000",
    "https://crummy-trinity-entree.ngrok-free.dev",
  ],
};

app.use(
  cors(corsOptions),
);
app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

app.use("/api/auth", authRoutes);
app.use("/api/admin/users", userRoutes);
app.use("/api/admin/bootcamps", adminBootcampRoutes);
app.use("/api/admin/divisions", divisionRoutes);
app.use("/api/admin/reports", reportsRoutes);
app.use("/api/users", publicUserRoutes);

// Public divisions endpoint for all authenticated users
app.get("/api/divisions", protect, async (req, res) => {
  try {
    const Division = (await import("./models/Division.model.js")).default;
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

app.use(
  "/api/bootcamps/:bootcampId/permissions",
  protect,
  async (req, res, next) => {
    const { bootcampId } = req.params;
    const userId = req.user.id;

    try {
      const bootcamp = await BootcampModel.findById(bootcampId);
      const isLeadInstructor = bootcamp.leadInstructor.toString() === userId;

      res.json({
        isLeadInstructor,
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({
        error: "Internal Server Error",
        message: err.message,
      });
    }
  },
);

app.use((err, req, res, next) => {
  console.error(err);
  let message = "Internal server error.";
  if (err) {
    if (typeof err === "string") message = err;
    else if (err.message) message = err.message;
    else if (err.error) message = err.error;
  }
  res.status(err.status || 500).json({
    error: err.name || "Server Error",
    message,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
});

await connectDB();

app.listen(port, "0.0.0.0", () => {
  console.log("Server is running on port: " + port);
  console.log("Access locally: http://localhost:" + port);
  console.log("Access on network: http://<YOUR_IP>:" + port);
});
