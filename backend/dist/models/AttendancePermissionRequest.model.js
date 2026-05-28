"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const AttendancePermissionRequestSchema = new mongoose_1.default.Schema({
    session: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'Session',
        required: true,
    },
    student: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    bootcamp: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'Bootcamp',
        required: true,
    },
    reason: {
        type: String,
        required: true,
        trim: true,
    },
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending',
        index: true,
    },
    reviewedBy: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'User',
    },
    reviewNote: {
        type: String,
        trim: true,
    },
}, {
    timestamps: true,
});
// Compound indexes for efficient queries
AttendancePermissionRequestSchema.index({ session: 1, student: 1 }, { unique: true });
AttendancePermissionRequestSchema.index({ bootcamp: 1, status: 1 });
const AttendancePermissionRequestModel = mongoose_1.default.model('AttendancePermissionRequest', AttendancePermissionRequestSchema);
exports.default = AttendancePermissionRequestModel;
