"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const groupProgressSchema = new mongoose_1.default.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    link: { type: String, required: true },
    group: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Group",
        required: true,
    },
    bootcamp: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Bootcamp",
        required: true,
    },
    submittedBy: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    weekNumber: {
        type: Number,
        required: true,
        min: 1,
    },
    instructorFeedback: {
        type: String,
    },
}, { timestamps: true });
groupProgressSchema.index({ group: 1, weekNumber: 1 }, { unique: true });
exports.default = mongoose_1.default.model("GroupProgress", groupProgressSchema);
