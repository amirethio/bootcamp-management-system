"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router({ mergeParams: true });
const anaytics_controller_1 = require("../controllers/anaytics.controller");
router.get("/overview", anaytics_controller_1.getOverview);
router.get("/attendance", anaytics_controller_1.getAttendanceTrend);
router.get("/tasks", anaytics_controller_1.getTaskCompletion);
router.get("/students", anaytics_controller_1.getStudentPerformance);
exports.default = router;
