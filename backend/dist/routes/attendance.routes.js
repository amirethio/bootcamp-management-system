"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const attendance_controller_1 = require("../controllers/attendance.controller");
const auth_1 = __importDefault(require("../middlewares/auth"));
const attendanceManagerOnly_1 = require("../middlewares/attendanceManagerOnly");
const router = express_1.default.Router();
router.use(auth_1.default);
/* ------------------------------------------------------------------ */
/* IMPORTANT: specific paths MUST be declared BEFORE the catch-all     */
/* `:studentId` route, otherwise Express routes /finalize, /live, etc. */
/* into markIndividualAttendance and you get "Invalid attendance data" */
/* ------------------------------------------------------------------ */
/* --- Student-only routes (no manager check) --- */
router.get("/student/attendance/permission-requests", attendance_controller_1.getMyPermissionRequests);
router.get("/student/bootcamps/:bootcampId/attendance", attendance_controller_1.getPersonalAttendance);
router.get("/student/bootcamps/:bootcampId/attendance/stat", attendance_controller_1.getPersonalAttendancePercentage);
router.post("/attendance/scan", attendance_controller_1.scanQRAndMarkAttendance);
router.post("/sessions/:sessionId/attendance/permission-request", attendance_controller_1.requestAttendancePermission);
/* --- Staff specific (sub-path) routes — declared BEFORE the dynamic
       `:studentId` ones below --- */
router.post("/sessions/:sessionId/attendance/bulk", attendanceManagerOnly_1.attendanceManagerOnly, attendance_controller_1.bulkMarkAttendance);
router.post("/sessions/:sessionId/attendance/qr/generate", attendanceManagerOnly_1.attendanceManagerOnly, attendance_controller_1.generateQRForSession);
router.post("/sessions/:sessionId/attendance/qr/deactivate", attendanceManagerOnly_1.attendanceManagerOnly, attendance_controller_1.deactivateQR);
router.get("/sessions/:sessionId/attendance/live", attendanceManagerOnly_1.attendanceManagerOnly, attendance_controller_1.getLiveAttendance);
router.post("/sessions/:sessionId/attendance/finalize", attendanceManagerOnly_1.attendanceManagerOnly, attendance_controller_1.finalizeAttendance);
router.get("/sessions/:sessionId/attendance", attendanceManagerOnly_1.attendanceManagerOnly, attendance_controller_1.getAttendanceSheet);
router.get("/bootcamps/:bootcampId/attendance/report", attendanceManagerOnly_1.attendanceManagerOnly, attendance_controller_1.attendanceReport);
router.get("/bootcamps/:bootcampId/attendance/export", attendanceManagerOnly_1.attendanceManagerOnly, attendance_controller_1.exportAttendanceReport);
router.get("/bootcamps/:bootcampId/attendance/permission-requests", attendanceManagerOnly_1.attendanceManagerOnly, attendance_controller_1.getPermissionRequests);
router.post("/attendance/permission-requests/:requestId/review", attendanceManagerOnly_1.attendanceManagerOnly, attendance_controller_1.reviewPermissionRequest);
/* --- Dynamic `:studentId` routes — MUST come last --- */
router.post("/sessions/:sessionId/attendance/:studentId/excused", attendanceManagerOnly_1.attendanceManagerOnly, attendance_controller_1.markExecusedAbsence);
router.post("/sessions/:sessionId/attendance/:studentId", attendanceManagerOnly_1.attendanceManagerOnly, attendance_controller_1.markIndividualAttendance);
router.delete("/sessions/:sessionId/attendance/:studentId", attendanceManagerOnly_1.attendanceManagerOnly, attendance_controller_1.removeAttendance);
exports.default = router;
