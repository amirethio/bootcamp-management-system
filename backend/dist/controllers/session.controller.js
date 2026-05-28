"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteSession = exports.cancelSession = exports.endSession = exports.startSession = exports.getSingleSession = exports.getBootcampSessions = exports.updateSession = exports.createSession = void 0;
const zod_1 = require("zod");
const mongoose_1 = __importDefault(require("mongoose"));
const Session_model_1 = __importDefault(require("../models/Session.model"));
const Bootcamp_model_1 = __importDefault(require("../models/Bootcamp.model"));
const User_model_1 = __importDefault(require("../models/User.model"));
const Enrollment_model_1 = __importDefault(require("../models/Enrollment.model"));
const Attendance_model_1 = __importDefault(require("../models/Attendance.model"));
const AttendancePermissionRequest_model_1 = __importDefault(require("../models/AttendancePermissionRequest.model"));
const sendNotification_1 = require("../utils/sendNotification");
// --- ZOD SCHEMAS ---
const baseSchema = zod_1.z.object({
    title: zod_1.z.string().min(1),
    description: zod_1.z.string().optional(),
    teacher: zod_1.z.string().min(1),
    division: zod_1.z.string().min(1),
    startTime: zod_1.z.string().datetime(),
    endTime: zod_1.z.string().datetime(),
    status: zod_1.z
        .enum(["Scheduled", "Cancelled", "In Progress", "Completed"])
        .default("Scheduled"),
});
const OnlineSession = baseSchema.extend({
    type: zod_1.z.literal("online"),
    link: zod_1.z.string().url("Valid URL is required for online sessions"),
    location: zod_1.z.undefined(),
});
const OnPlaceSession = baseSchema.extend({
    type: zod_1.z.literal("onPlace"),
    location: zod_1.z.string().min(1, "Location is required for on-site sessions"),
    link: zod_1.z.undefined(),
});
const CreateSessionSchema = zod_1.z.discriminatedUnion("type", [
    OnlineSession,
    OnPlaceSession,
]);
const UpdateSessionSchema = zod_1.z.object({
    title: zod_1.z.string().min(1).optional(),
    description: zod_1.z.string().optional(),
    teacher: zod_1.z.string().min(1).optional(),
    division: zod_1.z.string().min(1).optional(),
    startTime: zod_1.z.string().datetime().optional(),
    endTime: zod_1.z.string().datetime().optional(),
    type: zod_1.z.enum(["online", "onPlace"]).optional(),
    location: zod_1.z.string().optional(),
    link: zod_1.z.string().optional(),
    status: zod_1.z
        .enum(["Scheduled", "Cancelled", "In Progress", "Completed"])
        .optional(),
});
// --- HELPER FUNCTIONS ---
const checkConflicts = async (excludeSessionId, teacher, location, start, end) => {
    // Instructor conflict
    const instructorConflict = await Session_model_1.default.findOne({
        _id: { $ne: excludeSessionId },
        teacher,
        startTime: { $lt: end },
        endTime: { $gt: start },
        status: { $ne: "Cancelled" },
    });
    if (instructorConflict)
        return "Teacher is already assigned to another session at this time.";
    // Location conflict (only for on-site)
    if (location) {
        const locationConflict = await Session_model_1.default.findOne({
            _id: { $ne: excludeSessionId },
            location,
            startTime: { $lt: end },
            endTime: { $gt: start },
            status: { $ne: "Cancelled" },
        });
        if (locationConflict)
            return "Location is already occupied at this time.";
    }
    return null;
};
// --- CONTROLLERS ---
const createSession = async (req, res) => {
    try {
        const bootcampId = Array.isArray(req.params.bootcampId)
            ? Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId[0]
            : Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
        if (!mongoose_1.default.isValidObjectId(bootcampId)) {
            return res
                .status(400)
                .json({ error: "Validation Error", message: "Invalid bootcamp id." });
        }
        const validatedData = CreateSessionSchema.parse(req.body);
        const start = new Date(validatedData.startTime);
        const end = new Date(validatedData.endTime);
        // Time logic
        if (end <= start)
            return res.status(400).json({
                error: "Validation Error",
                message: "End time must be after start time.",
            });
        if (start < new Date())
            return res.status(400).json({
                error: "Invalid Time",
                message: "Start time cannot be in the past.",
            });
        // Conflict Check
        const conflictMsg = await checkConflicts(null, validatedData.teacher, validatedData.location, start, end);
        if (conflictMsg)
            return res
                .status(409)
                .json({ error: "Schedule Conflict", message: conflictMsg });
        const session = await Session_model_1.default.create({
            ...validatedData,
            bootcamp: bootcampId,
            startTime: start,
            endTime: end,
        });
        // Notify Students (Async)
        const bootcamp = (await Bootcamp_model_1.default.findById(bootcampId)
            .select("students name")
            .lean());
        if (bootcamp && bootcamp.students && bootcamp.students.length > 0) {
            const students = (await User_model_1.default.find({
                _id: { $in: bootcamp.students },
            })
                .select("_id")
                .lean());
            students.forEach((student) => {
                (0, sendNotification_1.sendNotification)({
                    userId: student._id,
                    title: `New Session: ${session.title}`,
                    message: `A new session has been added to ${bootcamp.name}.`,
                    type: "SESSION_REMINDER",
                }).catch((err) => console.error("Notification failed", err));
            });
        }
        return res
            .status(201)
            .json({ message: "Session created successfully", session });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError)
            return res
                .status(400)
                .json({ error: "Validation Error", details: error.issues });
        const message = error instanceof Error ? error.message : String(error);
        return res.status(500).json({ error: "Server Error", message });
    }
};
exports.createSession = createSession;
const updateSession = async (req, res) => {
    try {
        const bootcampId = Array.isArray(req.params.bootcampId)
            ? Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId[0]
            : Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
        const sessionId = Array.isArray(req.params.sessionId)
            ? Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId[0]
            : Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId;
        if (!mongoose_1.default.isValidObjectId(bootcampId) ||
            !mongoose_1.default.isValidObjectId(sessionId)) {
            return res
                .status(400)
                .json({ error: "Validation Error", message: "Invalid IDs." });
        }
        const session = await Session_model_1.default.findOne({
            _id: sessionId,
            bootcamp: bootcampId,
        });
        if (!session)
            return res
                .status(404)
                .json({ error: "Not Found", message: "Session not found." });
        const validatedData = UpdateSessionSchema.parse(req.body);
        // Merge and Validate
        const merged = {
            ...session.toObject(),
            ...validatedData,
            startTime: validatedData.startTime
                ? new Date(validatedData.startTime)
                : session.startTime,
            endTime: validatedData.endTime
                ? new Date(validatedData.endTime)
                : session.endTime,
        };
        // Strict type handling
        if (merged.type === "online")
            merged.location = undefined;
        if (merged.type === "onPlace")
            merged.link = undefined;
        // Run full schema check on merged data
        CreateSessionSchema.parse({
            ...merged,
            startTime: merged.startTime.toISOString(),
            endTime: merged.endTime.toISOString(),
        });
        if (merged.endTime <= merged.startTime) {
            return res.status(400).json({
                error: "Validation Error",
                message: "End time must be after start time.",
            });
        }
        const conflictMsg = await checkConflicts(sessionId, String(merged.teacher), merged.location ?? undefined, merged.startTime, merged.endTime);
        if (conflictMsg)
            return res
                .status(409)
                .json({ error: "Schedule Conflict", message: conflictMsg });
        Object.assign(session, merged);
        await session.save();
        return res
            .status(200)
            .json({ message: "Session updated successfully", session });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError)
            return res
                .status(400)
                .json({ error: "Validation Error", details: error.issues });
        const message = error instanceof Error ? error.message : String(error);
        return res.status(500).json({ error: "Server Error", message });
    }
};
exports.updateSession = updateSession;
const getBootcampSessions = async (req, res) => {
    try {
        const bootcampId = Array.isArray(req.params.bootcampId)
            ? Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId[0]
            : Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
        const teacher = typeof req.query.teacher === "string"
            ? req.query.teacher
            : Array.isArray(req.query.teacher)
                ? req.query.teacher[0]
                : undefined;
        const division = typeof req.query.division === "string"
            ? req.query.division
            : Array.isArray(req.query.division)
                ? req.query.division[0]
                : undefined;
        const startTime = typeof req.query.startTime === "string" ? req.query.startTime : undefined;
        const endTime = typeof req.query.endTime === "string" ? req.query.endTime : undefined;
        const filter = { bootcamp: bootcampId };
        if (teacher)
            filter.teacher = teacher;
        if (division)
            filter.division = division;
        if (startTime && endTime) {
            filter.startTime = { $lte: new Date(endTime) };
            filter.endTime = { $gte: new Date(startTime) };
        }
        const sessions = await Session_model_1.default.find(filter).sort({ startTime: 1 });
        return res.json({ sessions });
    }
    catch (err) {
        return res
            .status(500)
            .json({ error: "Server Error", message: "Failed to fetch sessions." });
    }
};
exports.getBootcampSessions = getBootcampSessions;
const getSingleSession = async (req, res) => {
    try {
        const sessionId = Array.isArray(req.params.sessionId)
            ? Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId[0]
            : Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId;
        if (!mongoose_1.default.isValidObjectId(sessionId))
            return res.status(400).json({ error: "Invalid ID" });
        const session = await Session_model_1.default.findById(sessionId);
        if (!session)
            return res.status(404).json({ message: "Session not found" });
        return res.status(200).json({ session });
    }
    catch (error) {
        return res.status(500).json({ error: "Server Error" });
    }
};
exports.getSingleSession = getSingleSession;
const startSession = async (req, res) => {
    try {
        const sessionId = Array.isArray(req.params.sessionId)
            ? Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId[0]
            : Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId;
        const session = await Session_model_1.default.findById(sessionId);
        if (!session)
            return res.status(404).json({ message: "Session not found." });
        if (["In Progress", "Completed", "Cancelled"].includes(session.status)) {
            return res.status(400).json({
                message: `Cannot start session. Current status: ${session.status}`,
            });
        }
        session.status = "In Progress";
        await session.save();
        return res.status(200).json({ message: "Session started", session });
    }
    catch (error) {
        return res.status(500).json({ error: "Server Error" });
    }
};
exports.startSession = startSession;
const endSession = async (req, res) => {
    try {
        const sessionId = Array.isArray(req.params.sessionId)
            ? Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId[0]
            : Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId;
        const session = await Session_model_1.default.findById(sessionId);
        if (!session || session.status === "Completed") {
            return res
                .status(400)
                .json({ message: "Session already completed or not found." });
        }
        // 1. Get all active enrollments
        const enrollments = await Enrollment_model_1.default.find({
            bootcamp: session.bootcamp,
            status: "active",
        }).select("student");
        const enrolledIds = enrollments.map((e) => e.student.toString());
        // 2. Get existing records (already marked by teacher)
        const markedAttendance = await Attendance_model_1.default.find({
            session: sessionId,
        }).select("student");
        const markedIds = markedAttendance.map((a) => a.student.toString());
        // 3. Get approved leaves
        const approvedLeaves = await AttendancePermissionRequest_model_1.default.find({
            session: sessionId,
            status: "Approved",
        }).select("student");
        const leaveIds = approvedLeaves.map((p) => p.student.toString());
        // 4. Determine Unmarked
        const unmarkedIds = enrolledIds.filter((id) => !markedIds.includes(id));
        const autoRecords = unmarkedIds.map((studentId) => ({
            session: sessionId,
            student: studentId,
            status: leaveIds.includes(studentId) ? "Excused" : "Absent",
            markedBy: req.user.id,
            markedAt: new Date(),
        }));
        if (autoRecords.length > 0)
            await Attendance_model_1.default.insertMany(autoRecords);
        session.status = "Completed";
        await session.save();
        return res.status(200).json({
            message: "Session ended and attendance finalized",
            summary: {
                absent: autoRecords.filter((r) => r.status === "Absent").length,
                excused: autoRecords.filter((r) => r.status === "Excused").length,
            },
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Server Error" });
    }
};
exports.endSession = endSession;
const cancelSession = async (req, res) => {
    try {
        const sessionId = Array.isArray(req.params.sessionId)
            ? Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId[0]
            : Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId;
        const session = await Session_model_1.default.findByIdAndUpdate(sessionId, { status: "Cancelled" }, { new: true });
        return res.status(200).json({ message: "Session cancelled", session });
    }
    catch (error) {
        return res.status(500).json({ error: "Server Error" });
    }
};
exports.cancelSession = cancelSession;
const deleteSession = async (req, res) => {
    try {
        const sessionId = Array.isArray(req.params.sessionId)
            ? Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId[0]
            : Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId;
        await Session_model_1.default.deleteOne({ _id: sessionId });
        return res.status(200).json({ message: "Session deleted permanently" });
    }
    catch (error) {
        return res.status(500).json({ error: "Server Error" });
    }
};
exports.deleteSession = deleteSession;
