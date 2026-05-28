"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const AttendanceQRSchema = new mongoose_1.default.Schema({
    session: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'Session',
        required: true,
    },
    bootcamp: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'Bootcamp',
        required: true,
    },
    qrToken: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },
    isActive: {
        type: Boolean,
        default: true,
        index: true,
    },
    expiresAt: {
        type: Date,
        required: true,
        index: true,
    },
    createdBy: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, {
    timestamps: true,
});
// Compound index for efficient queries
AttendanceQRSchema.index({ session: 1, isActive: 1 });
// TTL index to automatically delete expired QR codes
AttendanceQRSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const AttendanceQRModel = mongoose_1.default.model('AttendanceQR', AttendanceQRSchema);
exports.default = AttendanceQRModel;
