"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUserNotificationPreference = exports.deleteNotification = exports.markAllAsRead = exports.markAsRead = exports.unreadCount = exports.getNotifications = void 0;
const zod_1 = __importDefault(require("zod"));
const Notifications_model_1 = __importDefault(require("../models/Notifications.model"));
const User_model_1 = __importDefault(require("../models/User.model"));
const getErrorMessage = (err) => err instanceof Error ? err.message : String(err);
const paginationSchema = zod_1.default.object({
    page: zod_1.default.number().int().positive().default(1),
    limit: zod_1.default.number().int().positive().max(100).default(20),
});
const getNotifications = async (req, res) => {
    const query = {
        page: req.query.page !== undefined ? Number(req.query.page) : undefined,
        limit: req.query.limit !== undefined ? Number(req.query.limit) : undefined,
    };
    const parseResult = paginationSchema.safeParse(query);
    if (!parseResult.success) {
        const errors = parseResult.error.issues
            .map((issue) => issue.message)
            .join(", ");
        return res.status(400).json({
            error: "Invalid query parameters",
            message: errors,
        });
    }
    try {
        const { page, limit } = parseResult.data;
        const notifications = await Notifications_model_1.default.find({ userId: req.user.id })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);
        if (notifications.length === 0)
            return res.status(200).json({
                message: "No notifications found",
                data: [],
            });
        res.status(200).json({
            message: "Notifications retrieved successfully",
            data: notifications,
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({
            error: "Internal Server Error",
            message: getErrorMessage(err),
        });
    }
};
exports.getNotifications = getNotifications;
const unreadCount = async (req, res) => {
    try {
        const count = await Notifications_model_1.default.countDocuments({
            userId: req.user.id,
            isRead: false,
        });
        res.status(200).json({
            message: "Unread notifications count retrieved successfully",
            data: { unreadCount: count },
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
            message: getErrorMessage(err),
        });
    }
};
exports.unreadCount = unreadCount;
const markAsReadSchema = zod_1.default.object({
    notificationId: zod_1.default.string().min(1, "Notification ID is required"),
});
const markAsRead = async (req, res) => {
    const parseResult = markAsReadSchema.safeParse(req.params);
    if (!parseResult.success) {
        const errors = parseResult.error.issues
            .map((issue) => issue.message)
            .join(", ");
        return res.status(400).json({
            error: "Validation Error",
            message: errors,
        });
    }
    try {
        const { notificationId } = parseResult.data;
        const notification = await Notifications_model_1.default.findOne({
            _id: notificationId,
            userId: req.user.id,
        });
        if (!notification) {
            return res.status(404).json({
                error: "Notification not found",
                message: "The notification you are trying to mark as read does not exist",
            });
        }
        notification.isRead = true;
        await notification.save();
        res.status(200).json({
            message: "Notification marked as read successfully",
            data: notification,
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
            message: getErrorMessage(err),
        });
    }
};
exports.markAsRead = markAsRead;
const markAllAsRead = async (req, res) => {
    try {
        const result = await Notifications_model_1.default.updateMany({ userId: req.user.id, isRead: false }, { $set: { isRead: true } });
        res.status(200).json({
            message: "All notifications marked as read successfully",
            data: { modifiedCount: result.modifiedCount },
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
            message: getErrorMessage(err),
        });
    }
};
exports.markAllAsRead = markAllAsRead;
const deleteNotification = async (req, res) => {
    const parseResult = markAsReadSchema.safeParse(req.params);
    if (!parseResult.success) {
        const errors = parseResult.error.issues
            .map((issue) => issue.message)
            .join(", ");
        return res.status(400).json({
            error: "Validation Error",
            message: errors,
        });
    }
    try {
        const { notificationId } = parseResult.data;
        const notification = await Notifications_model_1.default.findOneAndDelete({
            _id: notificationId,
            userId: req.user.id,
        });
        if (!notification) {
            return res.status(404).json({
                error: "Notification not found",
                message: "The notification you are trying to delete does not exist",
            });
        }
        res.status(200).json({
            message: "Notification deleted successfully",
            data: notification,
        });
    }
    catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
            message: getErrorMessage(err),
        });
    }
};
exports.deleteNotification = deleteNotification;
const preferenceSchema = zod_1.default.object({
    email: zod_1.default.boolean().optional(),
    inApp: zod_1.default.boolean().optional(),
    types: zod_1.default
        .object({
        sessions: zod_1.default.boolean().optional(),
        grading: zod_1.default.boolean().optional(),
        bootcamp: zod_1.default.boolean().optional(),
        group: zod_1.default.boolean().optional(),
        task: zod_1.default.boolean().optional(),
    })
        .optional(),
});
const updateUserNotificationPreference = async (req, res) => {
    const userId = req.user.id;
    const parseResult = preferenceSchema.safeParse(req.body);
    if (!parseResult.success) {
        const errors = parseResult.error.issues
            .map((issue) => issue.message)
            .join(", ");
        return res.status(400).json({
            error: "Validation Error",
            message: errors,
        });
    }
    try {
        const preferences = parseResult.data;
        const user = await User_model_1.default.findById(userId);
        if (!user) {
            return res.status(404).json({
                error: "User not found",
                message: "The user for whom you are trying to update preferences does not exist",
            });
        }
        if (!user.notificationPreferences) {
            user.notificationPreferences = {
                email: false,
                inApp: false,
                types: {
                    sessions: false,
                    grading: false,
                    bootcamp: false,
                    group: false,
                    task: false,
                },
            };
        }
        if (!user.notificationPreferences.types) {
            user.notificationPreferences.types = {
                sessions: false,
                grading: false,
                bootcamp: false,
                group: false,
                task: false,
            };
        }
        if (preferences.email !== undefined)
            user.notificationPreferences.email = preferences.email;
        if (preferences.inApp !== undefined)
            user.notificationPreferences.inApp = preferences.inApp;
        if (preferences.types !== undefined) {
            user.notificationPreferences.types.sessions =
                preferences.types.sessions ??
                    user.notificationPreferences.types.sessions;
            user.notificationPreferences.types.grading =
                preferences.types.grading ?? user.notificationPreferences.types.grading;
            user.notificationPreferences.types.bootcamp =
                preferences.types.bootcamp ??
                    user.notificationPreferences.types.bootcamp;
            user.notificationPreferences.types.group =
                preferences.types.group ?? user.notificationPreferences.types.group;
            user.notificationPreferences.types.task =
                preferences.types.task ?? user.notificationPreferences.types.task;
        }
        await user.save();
        res.status(200).json({
            message: "Notification preferences updated successfully",
            data: user.notificationPreferences,
        });
    }
    catch (err) {
        console.log(err);
        res.status(500).json({
            error: "Internal Server Error",
            message: getErrorMessage(err),
        });
    }
};
exports.updateUserNotificationPreference = updateUserNotificationPreference;
