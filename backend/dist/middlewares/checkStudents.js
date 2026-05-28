"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkStudent = void 0;
const Bootcamp_model_1 = __importDefault(require("../models/Bootcamp.model"));
const Enrollment_model_1 = __importDefault(require("../models/Enrollment.model"));
const checkStudent = async (req, res, next) => {
    const userId = req.user.id;
    const { bootcampId } = req.params;
    try {
        const bootcamp = await Bootcamp_model_1.default.findById(bootcampId);
        if (!bootcamp) {
            return res.status(404).json({
                status: "fail",
                message: "Bootcamp not found",
            });
        }
        const enrollment = await Enrollment_model_1.default.findOne({
            student: userId,
            bootcamp: bootcampId,
        });
        if (!enrollment) {
            return res.status(403).json({
                status: "fail",
                message: "You are not enrolled in this bootcamp",
            });
        }
        next();
        return;
    }
    catch (err) {
        console.log(err);
        return res.status(500).json({
            status: "error",
            message: "Something went wrong while checking enrollment",
        });
    }
};
exports.checkStudent = checkStudent;
