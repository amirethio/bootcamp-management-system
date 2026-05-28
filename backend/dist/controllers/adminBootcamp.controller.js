"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reactivateBootcamp = exports.softDeleteBootcamp = exports.deleteBootcamp = exports.updateBootcamp = exports.assignLeadInstructor = exports.getBootcampById = exports.getAllBootcamps = exports.createBootcamp = void 0;
const zod_1 = require("zod");
const mongoose_1 = __importDefault(require("mongoose"));
const zod_2 = require("zod");
const Bootcamp_model_1 = __importDefault(require("../models/Bootcamp.model"));
const User_model_1 = __importDefault(require("../models/User.model"));
const Division_model_1 = __importDefault(require("../models/Division.model"));
const mailer_1 = __importDefault(require("../utils/mailer"));
const createBootcampSchema = zod_1.z.object({
    name: zod_1.z.string().min(2),
    division_id: zod_1.z.string().min(1),
    description: zod_1.z.string().optional(),
    startDate: zod_1.z.coerce.date(),
    endDate: zod_1.z.coerce.date(),
    leadInstructor: zod_1.z.string().optional(),
    students: zod_1.z.array(zod_1.z.string()).optional(),
});
const assignInstructorSchema = zod_1.z.object({
    instructorId: zod_1.z.string().min(1),
});
const updateBootcampSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).optional(),
    division_id: zod_1.z.string().min(1).optional(),
    description: zod_1.z.string().optional(),
    startDate: zod_1.z.coerce.date().optional(),
    endDate: zod_1.z.coerce.date().optional(),
    leadInstructor: zod_1.z.string().optional(),
    students: zod_1.z.array(zod_1.z.string()).optional(),
    isActive: zod_1.z.boolean().optional(),
});
// create bootcamp
const createBootcamp = async (req, res, next) => {
    try {
        const data = createBootcampSchema.parse(req.body);
        // validation
        const division = await Division_model_1.default.findById(data.division_id);
        if (!division) {
            return res.status(404).json({
                success: false,
                message: "Division not found",
            });
        }
        if (data.leadInstructor) {
            const instructor = await User_model_1.default.findById(data.leadInstructor);
            if (!instructor) {
                return res.status(404).json({
                    success: false,
                    message: "Instructor not found",
                });
            }
        }
        //  validate students
        let validStudents = [];
        if (data.students && data.students.length > 0) {
            // remove duplicates
            const uniqueIds = [...new Set(data.students)];
            const users = await User_model_1.default.find({
                _id: { $in: uniqueIds },
            }).select("_id");
            if (users.length !== uniqueIds.length) {
                return res.status(400).json({
                    success: false,
                    message: "One or more students not found",
                });
            }
            validStudents = uniqueIds;
        }
        //  create bootcamp
        const bootcamp = await Bootcamp_model_1.default.create({
            name: data.name,
            division_id: data.division_id,
            description: data.description,
            startDate: data.startDate,
            endDate: data.endDate,
            leadInstructor: data.leadInstructor || null,
            students: validStudents,
        });
        // Send email notification to lead instructor if assigned
        if (data.leadInstructor) {
            try {
                const instructor = await User_model_1.default.findById(data.leadInstructor);
                if (instructor) {
                    await mailer_1.default.sendMail({
                        from: process.env.EMAIL_USER,
                        to: instructor.email,
                        subject: `You've been assigned as Lead Instructor for ${data.name}`,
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
                    background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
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
                  .info-box {
                    background: #f9fafb;
                    border: 2px solid #e5e7eb;
                    border-radius: 8px;
                    padding: 20px;
                    margin: 20px 0;
                  }
                  .info-item {
                    padding: 8px 0;
                    border-bottom: 1px solid #e5e7eb;
                  }
                  .info-item:last-child {
                    border-bottom: none;
                  }
                  .info-label {
                    font-weight: bold;
                    color: #6b7280;
                    display: inline-block;
                    width: 120px;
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
                    <h1>🎓 Lead Instructor Assignment</h1>
                  </div>
                  <div class="content">
                    <p>Hi ${instructor.firstName},</p>
                    <p>Congratulations! You have been assigned as the <strong>Lead Instructor</strong> for:</p>
                    <div class="bootcamp-name">${data.name}</div>
                    <div class="info-box">
                      <div class="info-item">
                        <span class="info-label">Start Date:</span>
                        <span>${new Date(data.startDate).toLocaleDateString()}</span>
                      </div>
                      <div class="info-item">
                        <span class="info-label">End Date:</span>
                        <span>${new Date(data.endDate).toLocaleDateString()}</span>
                      </div>
                      <div class="info-item">
                        <span class="info-label">Division:</span>
                        <span>${division.name}</span>
                      </div>
                    </div>
                    <p>As the lead instructor, you have full control over:</p>
                    <ul>
                      <li>Managing sessions and attendance</li>
                      <li>Creating and grading tasks</li>
                      <li>Managing students and helpers</li>
                      <li>Uploading resources and content</li>
                      <li>Viewing analytics and reports</li>
                    </ul>
                    <p>You can access your bootcamp dashboard to get started.</p>
                  </div>
                  <div class="footer">
                    <p>CSEC Bootcamp Management System</p>
                  </div>
                </div>
              </body>
              </html>
            `,
                    });
                    console.log("Lead instructor notification email sent successfully");
                }
            }
            catch (emailError) {
                console.error("Failed to send lead instructor notification email:", emailError);
                // Don't fail the request if email fails
            }
        }
        return res.status(201).json({
            success: true,
            data: bootcamp,
        });
    }
    catch (err) {
        if (err instanceof zod_2.ZodError) {
            return res.status(400).json({
                success: false,
                message: "Validation error",
                issues: err.flatten().fieldErrors,
            });
        }
        next(err);
    }
};
exports.createBootcamp = createBootcamp;
// get all bootcamps
const getAllBootcamps = async (req, res, next) => {
    try {
        const bootcamps = await Bootcamp_model_1.default.find()
            .populate("leadInstructor", "firstName lastName email")
            .populate("division_id", "name")
            .lean();
        // Import models
        const Enrollment = (await Promise.resolve().then(() => __importStar(require("../models/Enrollment.model")))).default;
        const SessionModel = (await Promise.resolve().then(() => __importStar(require("../models/Session.model")))).default;
        // Add counts for each bootcamp and transform data structure
        const bootcampsWithCounts = await Promise.all(bootcamps.map(async (bootcamp) => {
            const enrollmentCount = await Enrollment.countDocuments({
                bootcamp: bootcamp._id,
                status: "active",
            });
            const sessionCount = await SessionModel.countDocuments({
                bootcamp: bootcamp._id,
            });
            return {
                _id: bootcamp._id,
                name: bootcamp.name,
                description: bootcamp.description,
                division: bootcamp.division_id?.name || null,
                division_id: bootcamp.division_id,
                startDate: bootcamp.startDate,
                endDate: bootcamp.endDate,
                leadInstructor: bootcamp.leadInstructor,
                isActive: bootcamp.isActive,
                enrollmentCount,
                sessionCount,
                createdAt: bootcamp.createdAt,
                updatedAt: bootcamp.updatedAt,
            };
        }));
        return res.status(200).json({
            success: true,
            data: bootcampsWithCounts,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.getAllBootcamps = getAllBootcamps;
// get single bootcamp by id
const getBootcampById = async (req, res, next) => {
    try {
        const bootcamp = await Bootcamp_model_1.default.findById(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id)
            .populate("leadInstructor", "firstName lastName email")
            .populate("division_id", "name")
            .lean();
        if (!bootcamp) {
            return res.status(404).json({
                success: false,
                message: "Bootcamp not found",
            });
        }
        // Import models
        const Enrollment = (await Promise.resolve().then(() => __importStar(require("../models/Enrollment.model")))).default;
        const SessionModel = (await Promise.resolve().then(() => __importStar(require("../models/Session.model")))).default;
        // Get enrollment count and enrolled students
        const enrollments = await Enrollment.find({
            bootcamp: bootcamp._id,
            status: "active",
        })
            .populate("student", "firstName lastName email")
            .lean();
        const students = enrollments.map((e) => e.student).filter((s) => s != null);
        // Get sessions
        const sessions = await SessionModel.find({
            bootcamp: bootcamp._id,
        }).lean();
        return res.status(200).json({
            success: true,
            data: {
                ...bootcamp,
                students,
                sessions,
                enrollmentCount: students.length,
                sessionCount: sessions.length,
            },
        });
    }
    catch (err) {
        if (err.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Bootcamp ID",
            });
        }
        next(err);
    }
};
exports.getBootcampById = getBootcampById;
// assign lead instructor for the bootcamp
const assignLeadInstructor = async (req, res, next) => {
    try {
        const { instructorId } = assignInstructorSchema.parse(req.body);
        //  verify instructor exists
        const user = await User_model_1.default.findById(instructorId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Instructor not found",
            });
        }
        // 2. update bootcamp
        const bootcamp = await Bootcamp_model_1.default.findByIdAndUpdate(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, { leadInstructor: instructorId }, { new: true })
            .populate("leadInstructor", "firstName lastName")
            .populate("students", "firstName lastName email");
        if (!bootcamp) {
            return res.status(404).json({
                success: false,
                message: "Bootcamp not found",
            });
        }
        return res.status(200).json({
            success: true,
            data: bootcamp,
        });
    }
    catch (err) {
        if (err instanceof zod_2.ZodError) {
            return res.status(400).json({
                success: false,
                message: "Validation error",
                issues: err.issues,
            });
        }
        next(err);
    }
};
exports.assignLeadInstructor = assignLeadInstructor;
const updateBootcamp = async (req, res, next) => {
    try {
        const data = updateBootcampSchema.parse(req.body);
        if (!mongoose_1.default.Types.ObjectId.isValid(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Bootcamp ID",
            });
        }
        // validate instructor
        if (data.leadInstructor) {
            const user = await User_model_1.default.findById(data.leadInstructor);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Instructor not found",
                });
            }
        }
        // validate students
        if (data.students) {
            const uniqueIds = [...new Set(data.students)];
            const users = await User_model_1.default.find({
                _id: { $in: uniqueIds },
            });
            if (users.length !== uniqueIds.length) {
                return res.status(400).json({
                    success: false,
                    message: "One or more students not found",
                });
            }
            data.students = uniqueIds;
        }
        const bootcamp = await Bootcamp_model_1.default.findByIdAndUpdate(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, data, {
            new: true,
        })
            .populate("leadInstructor", "firstName lastName email")
            .populate("division_id", "name")
            .populate("students", "firstName lastName email");
        if (!bootcamp) {
            return res.status(404).json({
                success: false,
                message: "Bootcamp not found",
            });
        }
        return res.status(200).json({
            success: true,
            data: bootcamp,
        });
    }
    catch (err) {
        if (err instanceof zod_2.ZodError) {
            return res.status(400).json({
                success: false,
                message: "Validation error",
                issues: err.flatten().fieldErrors,
            });
        }
        next(err);
    }
};
exports.updateBootcamp = updateBootcamp;
const deleteBootcamp = async (req, res, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Bootcamp ID",
            });
        }
        const bootcamp = await Bootcamp_model_1.default.findByIdAndDelete(id);
        if (!bootcamp) {
            return res.status(404).json({
                success: false,
                message: "Bootcamp not found",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Bootcamp permanently deleted",
        });
    }
    catch (err) {
        next(err);
    }
};
exports.deleteBootcamp = deleteBootcamp;
const softDeleteBootcamp = async (req, res, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        // validation
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Bootcamp ID",
            });
        }
        const bootcamp = await Bootcamp_model_1.default.findByIdAndUpdate(id, { isActive: false }, { new: true });
        if (!bootcamp) {
            return res.status(404).json({
                success: false,
                message: "Bootcamp not found",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Bootcamp deactivated successfully",
            data: bootcamp,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.softDeleteBootcamp = softDeleteBootcamp;
const reactivateBootcamp = async (req, res, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Bootcamp ID",
            });
        }
        const bootcamp = await Bootcamp_model_1.default.findByIdAndUpdate(id, { isActive: true }, { new: true });
        if (!bootcamp) {
            return res.status(404).json({
                success: false,
                message: "Bootcamp not found",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Bootcamp reactivated successfully",
            data: bootcamp,
        });
    }
    catch (err) {
        next(err);
    }
};
exports.reactivateBootcamp = reactivateBootcamp;
