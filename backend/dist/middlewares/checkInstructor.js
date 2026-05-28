"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkInstructor = void 0;
const Bootcamp_model_1 = __importDefault(require("../models/Bootcamp.model"));
const checkInstructor = async (req, res, next) => {
    const { bootcampId } = req.params;
    const userId = req.user.id;
    try {
        const bootcamp = await Bootcamp_model_1.default.findById(bootcampId);
        if (!bootcamp) {
            return res.status(404).json({
                error: "Not Found",
                message: "Bootcamp not found.",
            });
        }
        if (!bootcamp.leadInstructor || bootcamp.leadInstructor.toString() !== userId) {
            return res.status(403).json({
                error: "Forbidden",
                message: "You do not have permission to perform this action.",
            });
        }
        next();
    }
    catch (err) {
        console.error(err);
        const message = err instanceof Error ? err.message : String(err);
        return res.status(500).json({
            error: "Internal Server Error",
            message,
        });
    }
};
exports.checkInstructor = checkInstructor;
