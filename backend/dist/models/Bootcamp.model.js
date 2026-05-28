"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const bootcampSchema = new mongoose_1.default.Schema({
    name: { type: String, required: true, trim: true },
    division_id: { type: mongoose_1.default.Schema.Types.ObjectId, ref: "Division", required: true },
    description: { type: String, default: "" },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    leadInstructor: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        default: null,
    },
    students: [
        {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "User",
        }
    ],
    isActive: { type: Boolean, default: true, index: true },
}, { timestamps: true });
exports.default = mongoose_1.default.model("Bootcamp", bootcampSchema);
