"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.attendanceManagerOnly = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Bootcamp_model_1 = __importDefault(require("../models/Bootcamp.model"));
const BootcampHelper_model_1 = __importDefault(require("../models/BootcampHelper.model"));
const Session_model_1 = __importDefault(require("../models/Session.model"));
const AttendancePermissionRequest_model_1 = __importDefault(require("../models/AttendancePermissionRequest.model"));
async function resolveBootcampId(req) {
    if (req.params.bootcampId &&
        mongoose_1.default.isValidObjectId(req.params.bootcampId)) {
        return req.params.bootcampId;
    }
    if (req.params.sessionId && mongoose_1.default.isValidObjectId(req.params.sessionId)) {
        const session = await Session_model_1.default.findById(req.params.sessionId).select("bootcamp");
        return session?.bootcamp?.toString() || null;
    }
    if (req.params.requestId && mongoose_1.default.isValidObjectId(req.params.requestId)) {
        const request = await AttendancePermissionRequest_model_1.default.findById(req.params.requestId).select("bootcamp");
        return request?.bootcamp?.toString() || null;
    }
    return null;
}
const attendanceManagerOnly = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const bootcampId = await resolveBootcampId(req);
        if (!bootcampId || typeof bootcampId !== 'string') {
            return res.status(400).json({
                error: "Validation Error",
                message: "Could not resolve bootcamp from request.",
            });
        }
        const bootcamp = await Bootcamp_model_1.default.findById(bootcampId).select("leadInstructor");
        if (!bootcamp) {
            return res
                .status(404)
                .json({ error: "Not Found", message: "Bootcamp not found." });
        }
        // 1. Lead instructor passes
        if (bootcamp.leadInstructor?.toString() === userId) {
            if (typeof bootcampId === 'string')
                req.bootcampId = bootcampId;
            return next();
        }
        // 2. Helper with attendance permission passes
        const helper = await BootcampHelper_model_1.default.findOne({
            bootcamp: bootcampId,
            user: userId,
        });
        if (!helper || !helper.permissions?.attendance) {
            return res.status(403).json({
                error: "Forbidden",
                message: "You do not have permission to manage attendance for this bootcamp.",
            });
        }
        if (typeof bootcampId === 'string')
            req.bootcampId = bootcampId;
        return next();
    }
    catch (err) {
        return res
            .status(500)
            .json({ error: "Internal Server Error", message: err.message });
    }
};
exports.attendanceManagerOnly = attendanceManagerOnly;
