"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllHelpers = exports.deleteHelper = exports.getHelpersData = exports.updateHelper = exports.addHelper = exports.getSingleBootcamp = exports.getBootcamps = void 0;
const Bootcamp_model_1 = __importDefault(require("./../models/Bootcamp.model"));
const User_model_1 = __importDefault(require("../models/User.model"));
const zod_1 = __importDefault(require("zod"));
const BootcampHelper_model_1 = __importDefault(require("../models/BootcampHelper.model"));
const mailer_1 = __importDefault(require("../utils/mailer"));
const addUserSchema = zod_1.default.object({
    user: zod_1.default.string().min(1),
    permissions: zod_1.default.object({
        studentManagement: zod_1.default.boolean().optional(),
        sessions: zod_1.default.boolean().optional(),
        attendance: zod_1.default.boolean().optional(),
        content: zod_1.default.boolean().optional(),
        tasks: zod_1.default.boolean().optional(),
        groups: zod_1.default.boolean().optional(),
        analytics: zod_1.default.boolean().optional(),
    }),
});
const getBootcamps = async (req, res) => {
    try {
        const user = req.user;
        const bootcampData = await Bootcamp_model_1.default.find({
            leadInstructor: user.id,
        });
        if (!bootcampData || bootcampData.length === 0) {
            return res
                .status(404)
                .json({ message: "No bootcamps found under this instructor" });
        }
        res.status(200).json({ bootcamps: bootcampData });
    }
    catch (err) {
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.getBootcamps = getBootcamps;
const getSingleBootcamp = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    const userId = req.user.id;
    try {
        const bootcampData = await Bootcamp_model_1.default.findOne({
            _id: bootcampId,
            leadInstructor: userId,
        });
        res.status(200).json({
            bootcampData,
        });
    }
    catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.getSingleBootcamp = getSingleBootcamp;
const addHelper = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    console.log('=== ADD HELPER DEBUG ===');
    console.log('bootcampId from params:', bootcampId);
    console.log('req.body:', req.body);
    try {
        const { user, permissions } = addUserSchema.parse(req.body);
        // check user exists
        const existingUser = await User_model_1.default.findById(user);
        if (!existingUser) {
            return res.status(404).json({
                message: "User not found",
            });
        }
        // Get bootcamp details for email
        const bootcampData = await Bootcamp_model_1.default.findById(bootcampId);
        if (!bootcampData) {
            return res.status(404).json({
                message: "Bootcamp not found",
            });
        }
        // prevent duplicates
        const existingHelper = await BootcampHelper_model_1.default.findOne({
            bootcamp: bootcampId,
            user,
        });
        if (existingHelper) {
            return res.status(409).json({
                message: "Helper already exists",
            });
        }
        console.log('Creating helper with:', { bootcamp: bootcampId, user, permissions });
        const helper = await BootcampHelper_model_1.default.create({
            bootcamp: bootcampId,
            user,
            permissions,
        });
        // Populate user details before returning
        const populatedHelper = await BootcampHelper_model_1.default.findById(helper._id).populate('user', 'firstName lastName email');
        console.log('Helper created successfully:', populatedHelper);
        // Send email notification to the helper
        try {
            const permissionsList = Object.entries(permissions)
                .filter(([_, value]) => value === true)
                .map(([key]) => {
                const names = {
                    studentManagement: 'Student Management',
                    sessions: 'Sessions',
                    attendance: 'Attendance',
                    content: 'Content',
                    tasks: 'Tasks',
                    groups: 'Groups',
                    analytics: 'Analytics',
                };
                return names[key] || key;
            });
            await mailer_1.default.sendMail({
                from: process.env.EMAIL_USER,
                to: existingUser.email,
                subject: `You've been added as a Helper to ${bootcampData.name}`,
                html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f5f5f5;
              }
              .container {
                background: white;
                border-radius: 10px;
                overflow: hidden;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
              }
              .header {
                background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
                color: white;
                padding: 40px 30px;
                text-align: center;
              }
              .header h1 {
                margin: 0;
                font-size: 28px;
              }
              .content {
                padding: 40px 30px;
              }
              .bootcamp-name {
                font-size: 24px;
                color: #1f2937;
                font-weight: bold;
                margin: 20px 0;
              }
              .permissions-box {
                background: #f9fafb;
                border: 2px solid #e5e7eb;
                border-radius: 8px;
                padding: 20px;
                margin: 20px 0;
              }
              .permissions-box h3 {
                margin-top: 0;
                color: #1f2937;
              }
              .permission-item {
                padding: 8px 12px;
                background: white;
                border-left: 4px solid #3b82f6;
                margin: 8px 0;
                border-radius: 4px;
              }
              .footer {
                background: #f9fafb;
                padding: 20px 30px;
                text-align: center;
                color: #6b7280;
                font-size: 14px;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🎉 Helper Role Assigned</h1>
              </div>
              <div class="content">
                <p>Hi ${existingUser.firstName},</p>
                <p>You have been added as a <strong>Helper</strong> to the following bootcamp:</p>
                <div class="bootcamp-name">${bootcampData.name}</div>
                <p>As a helper, you have been granted the following permissions:</p>
                <div class="permissions-box">
                  <h3>Your Permissions</h3>
                  ${permissionsList.length > 0
                    ? permissionsList.map(p => `<div class="permission-item">✓ ${p}</div>`).join('')
                    : '<p>No specific permissions assigned yet.</p>'}
                </div>
                <p>You can now access the bootcamp and perform actions based on your assigned permissions.</p>
                <p>If you have any questions, please contact the lead instructor.</p>
              </div>
              <div class="footer">
                <p>CSEC Bootcamp Management System</p>
              </div>
            </div>
          </body>
          </html>
        `,
            });
            console.log('Helper notification email sent successfully');
        }
        catch (emailError) {
            console.error('Failed to send helper notification email:', emailError);
            // Don't fail the request if email fails
        }
        return res.status(201).json({
            message: "Helper added successfully",
            data: populatedHelper,
        });
    }
    catch (err) {
        console.error('Error adding helper:', err);
        return res.status(500).json({
            message: "Internal server error",
            error: err.message,
        });
    }
};
exports.addHelper = addHelper;
const updateHelper = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    try {
        const { user, permissions } = addUserSchema.parse(req.body);
        const helper = await BootcampHelper_model_1.default.findOneAndUpdate({
            bootcamp: bootcampId,
            user,
        }, {
            $set: { permissions },
        }, {
            new: true,
        }).populate('user', 'firstName lastName email');
        if (!helper) {
            return res.status(404).json({
                message: "Helper not found",
            });
        }
        return res.status(200).json({
            message: "Helper updated successfully",
            data: helper,
        });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Internal server error",
            error: err.message,
        });
    }
};
exports.updateHelper = updateHelper;
const getHelpersData = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    const helperId = Array.isArray(req.params.helperId) ? req.params.helperId[0] : req.params.helperId;
    try {
        const bootcampData = await BootcampHelper_model_1.default.findOne({
            bootcamp: bootcampId,
            user: helperId,
        }).populate('user', 'firstName lastName email');
        if (!bootcampData) {
            return res.status(404).json({
                message: "Helper not found",
            });
        }
        res.status(200).json({
            bootcampData,
        });
    }
    catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};
exports.getHelpersData = getHelpersData;
const deleteHelper = async (req, res, next) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    const helperId = Array.isArray(req.params.helperId) ? req.params.helperId[0] : req.params.helperId;
    try {
        const bootcampData = await BootcampHelper_model_1.default.findOneAndDelete({
            bootcamp: bootcampId,
            user: helperId,
        });
        if (!bootcampData) {
            return res.status(404).json({
                message: "Helper not found",
            });
        }
        res.status(200).json({
            message: "Helper removed successfully",
            bootcampData,
        });
    }
    catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};
exports.deleteHelper = deleteHelper;
const getAllHelpers = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    try {
        const helpers = await BootcampHelper_model_1.default.find({
            bootcamp: bootcampId,
        }).populate('user', 'firstName lastName email');
        res.status(200).json({
            message: helpers.length === 0 ? "No helpers found" : "Helpers retrieved successfully",
            helpers,
        });
    }
    catch (err) {
        console.log(err);
        res.status(500).json({ message: "Internal server error", error: err.message });
    }
};
exports.getAllHelpers = getAllHelpers;
