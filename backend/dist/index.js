"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const swagger_1 = require("./swagger");
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const db_1 = __importDefault(require("./db/db"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const resource_routes_1 = __importDefault(require("./routes/resource.routes"));
const division_routes_1 = __importDefault(require("./routes/division.routes"));
const session_routes_1 = __importDefault(require("./routes/session.routes"));
const attendance_routes_1 = __importDefault(require("./routes/attendance.routes"));
const adminBootcamp_routes_1 = __importDefault(require("./routes/adminBootcamp.routes"));
const task_routes_1 = __importDefault(require("./routes/task.routes"));
const studentTask_routes_1 = __importDefault(require("./routes/studentTask.routes"));
const studentSubmission_routes_1 = __importDefault(require("./routes/studentSubmission.routes"));
const instructor_routes_1 = __importDefault(require("./routes/instructor.routes"));
const groups_routes_1 = __importDefault(require("./routes/groups.routes"));
const progress_routes_1 = __importDefault(require("./routes/progress.routes"));
const grading_routes_1 = __importDefault(require("./routes/grading.routes"));
const studentFeedback_routes_1 = __importDefault(require("./routes/studentFeedback.routes"));
const instructorFeedback_routes_1 = __importDefault(require("./routes/instructorFeedback.routes"));
const roster_routes_1 = __importDefault(require("./routes/roster.routes"));
const notifications_routes_1 = __importDefault(require("./routes/notifications.routes"));
const reports_routes_1 = __importDefault(require("./routes/reports.routes"));
const auth_1 = __importDefault(require("./middlewares/auth"));
const analytics_routes_1 = __importDefault(require("./routes/analytics.routes"));
const publicUser_routes_1 = __importDefault(require("./routes/publicUser.routes"));
const bootcamp_routes_1 = __importDefault(require("./routes/bootcamp.routes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const port = parseInt(process.env.PORT || "5000", 10);
const corsOptions = {
    origin: [
        "http://localhost:3000",
        "https://crummy-trinity-entree.ngrok-free.dev",
    ],
};
app.use((0, cors_1.default)(corsOptions));
app.use(express_1.default.json());
app.use("/api-docs", swagger_1.swaggerUi.serve, swagger_1.swaggerUi.setup(swagger_1.swaggerSpecs));
app.use("/api/auth", auth_routes_1.default);
app.use("/api/admin/users", user_routes_1.default);
app.use("/api/admin/bootcamps", adminBootcamp_routes_1.default);
app.use("/api/admin/divisions", division_routes_1.default);
app.use("/api/admin/reports", reports_routes_1.default);
app.use("/api/users", publicUser_routes_1.default);
// Public divisions endpoint for all authenticated users
app.get("/api/divisions", auth_1.default, async (req, res) => {
    try {
        const Division = (await Promise.resolve().then(() => __importStar(require("./models/Division.model")))).default;
        const divisions = await Division.find({ isDeleted: false })
            .sort({ name: 1 })
            .lean();
        res.json({
            success: true,
            data: divisions,
            message: "Divisions fetched successfully.",
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch divisions",
        });
    }
});
app.use("/api/bootcamps/:bootcampId/instructor", instructor_routes_1.default);
app.use("/api/bootcamps/:bootcampId/groups", groups_routes_1.default);
app.use("/api/bootcamps/:bootcampId/sessions", session_routes_1.default);
app.use("/api/bootcamps/:bootcampId/students", roster_routes_1.default);
app.use("/api/bootcamps/:bootcampId/progress/", progress_routes_1.default);
app.use("/api/bootcamps/:bootcampId/analytics", analytics_routes_1.default);
app.use("/api/bootcamps/:bootcampId/:sessionId/resources", resource_routes_1.default);
app.use("/api/bootcamps/:bootcampId/resources", resource_routes_1.default);
app.use("/api/bootcamps/:bootcampId/tasks", task_routes_1.default);
app.use("/api/bootcamps/:bootcampId/students", roster_routes_1.default);
app.use("/api/bootcamps/:bootcampId/analytics", analytics_routes_1.default);
app.use("/api/bootcamps", bootcamp_routes_1.default);
app.use("/api/student/tasks", studentTask_routes_1.default);
app.use("/api/student/submissions", studentSubmission_routes_1.default);
app.use("/api/instructor/bootcamps/:bootcampId/submissions/", grading_routes_1.default);
app.use("/api/instructor/bootcamps/:bootcampId/", instructorFeedback_routes_1.default);
app.use("/api/student/sessions", studentFeedback_routes_1.default);
app.use("/api/notifications", notifications_routes_1.default);
app.use("/api/bootcamps", bootcamp_routes_1.default);
app.use("/api/attendance", attendance_routes_1.default);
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
app.use((err, req, res, next) => {
    console.error(err);
    let message = "Internal server error.";
    if (err) {
        if (typeof err === "string")
            message = err;
        else if (err.message)
            message = err.message;
        else if (err instanceof Error)
            message = err.message;
    }
    res.status(err.status || 500).json({
        error: err.name || "Server Error",
        message,
        stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
    });
});
const startServer = async () => {
    await (0, db_1.default)();
    app.listen(port, "0.0.0.0", () => {
        console.log("Server is running on port: " + port);
        console.log("Access locally: http://localhost:" + port);
        console.log("Access on network: http://<YOUR_IP>:" + port);
    });
};
startServer();
