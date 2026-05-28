"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// add array of helpers which have bootcmap id from bootcamp and also user id from user
const mongoose_1 = __importDefault(require("mongoose"));
const permissionSchema = new mongoose_1.default.Schema({
    studentManagement: { type: Boolean, default: false },
    sessions: { type: Boolean, default: false },
    attendance: { type: Boolean, default: false },
    content: { type: Boolean, default: false },
    tasks: { type: Boolean, default: false },
    groups: { type: Boolean, default: false },
    analytics: { type: Boolean, default: false },
}, { _id: false });
const bootcampMemberSchema = new mongoose_1.default.Schema({
    bootcamp: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Bootcamp",
        required: true,
    },
    user: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    permissions: {
        type: permissionSchema,
        default: () => ({}),
    },
}, { timestamps: true });
bootcampMemberSchema.index({ bootcamp: 1, user: 1 }, { unique: true });
exports.default = mongoose_1.default.model("BootcampMember", bootcampMemberSchema);
