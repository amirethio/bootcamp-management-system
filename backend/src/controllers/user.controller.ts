import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "../models/User.model";
import Division from "../models/Division.model";
import Bootcamp from "../models/Bootcamp.model";
import Enrollment from "../models/Enrollment.model";
import { sendError, sendResponse } from "../utils/response";
import z from "zod";
import transporter from "../utils/mailer";
import crypto from "crypto";

import { ROLES, STATUSES } from "../utils/constants";
import type { Role, Status } from "../utils/constants";


function generateRandomPassword(length = 12) {
  return crypto
    .randomBytes(length)
    .toString("base64")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, length);
}
const BCRYPT_ROUNDS = 10;

function publicUser(doc: any) {
  if (!doc) return null;
  const o = doc.toObject ? doc.toObject() : { ...doc };
  delete o.password;
  delete o.refreshToken;
  return o;
}


export const createUserSchema = z.object({
  firstName: z.string().min(2, "firstName is required."),
  lastName: z.string().min(2, "lastName is required."),
  username: z.string().min(3, "username is required."),
  email: z.string().email("Invalid email address."),
  role: z.enum(ROLES, {
    message: `role must be one of: ${ROLES.join(", ")}.`,
  }),
  divisions: z.array(z.string()),
  status: z.enum(STATUSES, {
    message: `status must be one of: ${STATUSES.join(", ")}.`,
  }),
});

export async function createUser(req: Request, res: Response) {
  const parseResult = createUserSchema.safeParse(req.body ?? {});
  if (!parseResult.success) {
    const error = parseResult.error.issues[0];
    return sendError(res, {
      status: 400,
      error: "Validation Error",
      message: error.message,
    });
  }
  const { firstName, lastName, username, email, role, divisions, status } =
    parseResult.data;

  const randomPassword = generateRandomPassword(12);

  // Validate division IDs
  for (const id of divisions) {
    if (!mongoose.isValidObjectId(id)) {
      return sendError(res, {
        status: 400,
        error: "Validation Error",
        message: "Each division must be a valid MongoDB ObjectId.",
      });
    }
  }
  if (divisions.length > 0) {
    const count = await Division.countDocuments({
      _id: { $in: divisions.map((id) => new mongoose.Types.ObjectId(id)) },
    });
    if (count !== divisions.length) {
      return sendError(res, {
        status: 400,
        error: "Validation Error",
        message: "One or more division ids do not exist.",
      });
    }
  }

  try {
    const passwordHash = await bcrypt.hash(
      String(randomPassword),
      BCRYPT_ROUNDS,
    );
    const created = await User.create({
      firstName: String(firstName).trim(),
      lastName: String(lastName).trim(),
      username: String(username).trim(),
      email: String(email).trim().toLowerCase(),
      password: passwordHash,
      role,
      divisions,
      status,
    });
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Welcome to CSEC Bootcamp Management System",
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
                            background: linear-gradient(135deg, #1f2937 0%, #374151 100%);
                            color: white;
                            padding: 40px 30px;
                            text-align: center;
                        }
                        .logo {
                            font-size: 24px;
                            font-weight: bold;
                            margin-bottom: 10px;
                            letter-spacing: 2px;
                        }
                        .header h1 {
                            margin: 10px 0 0 0;
                            font-size: 28px;
                        }
                        .header p {
                            margin: 10px 0 0 0;
                            opacity: 0.9;
                        }
                        .content {
                            padding: 40px 30px;
                        }
                        .greeting {
                            font-size: 18px;
                            color: #1f2937;
                            margin-bottom: 20px;
                        }
                        .credentials-box {
                            background: #f9fafb;
                            border: 2px solid #e5e7eb;
                            border-radius: 8px;
                            padding: 25px;
                            margin: 25px 0;
                        }
                        .credentials-box h3 {
                            margin-top: 0;
                            color: #1f2937;
                            font-size: 18px;
                            margin-bottom: 20px;
                        }
                        .credential-item {
                            margin: 15px 0;
                            padding: 12px;
                            background: white;
                            border-radius: 6px;
                            border-left: 4px solid #1f2937;
                        }
                        .credential-label {
                            font-weight: bold;
                            color: #6b7280;
                            font-size: 12px;
                            text-transform: uppercase;
                            letter-spacing: 0.5px;
                            display: block;
                            margin-bottom: 5px;
                        }
                        .credential-value {
                            font-family: 'Courier New', monospace;
                            font-size: 16px;
                            color: #059669;
                            font-weight: bold;
                            word-break: break-all;
                        }
                        .button {
                            display: inline-block;
                            background: #1f2937;
                            color: white !important;
                            padding: 14px 40px;
                            text-decoration: none;
                            border-radius: 6px;
                            margin: 25px 0;
                            font-weight: bold;
                            font-size: 16px;
                            transition: background 0.3s;
                        }
                        .button:hover {
                            background: #374151;
                        }
                        .warning {
                            background: #fef3c7;
                            border-left: 4px solid #f59e0b;
                            padding: 15px 20px;
                            margin: 25px 0;
                            border-radius: 6px;
                        }
                        .warning strong {
                            color: #92400e;
                            display: block;
                            margin-bottom: 5px;
                        }
                        .warning p {
                            margin: 0;
                            color: #78350f;
                        }
                        .footer {
                            background: #f9fafb;
                            text-align: center;
                            padding: 30px;
                            color: #6b7280;
                            font-size: 14px;
                            border-top: 1px solid #e5e7eb;
                        }
                        .footer p {
                            margin: 5px 0;
                        }
                        .csec-badge {
                            display: inline-block;
                            background: #374151;
                            color: white;
                            padding: 5px 15px;
                            border-radius: 20px;
                            font-size: 12px;
                            font-weight: bold;
                            margin-top: 10px;
                        }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <div class="logo">CSEC</div>
                            <h1>Welcome to Bootcamp Management System</h1>
                            <p>Your account has been created successfully</p>
                        </div>

                        <div class="content">
                            <p class="greeting">Hello <strong>${firstName} ${lastName}</strong>,</p>

                            <p>Your account has been created in the <strong>CSEC Bootcamp Management System</strong>. You can now access the platform using the credentials below:</p>

                            <div class="credentials-box">
                                <h3>🔐 Your Login Credentials</h3>

                                <div class="credential-item">
                                    <span class="credential-label">Email Address</span>
                                    <span class="credential-value">${email}</span>
                                </div>

                                <div class="credential-item">
                                    <span class="credential-label">Username</span>
                                    <span class="credential-value">${username}</span>
                                </div>

                                <div class="credential-item">
                                    <span class="credential-label">Temporary Password</span>
                                    <span class="credential-value">${randomPassword}</span>
                                </div>
                            </div>

                            <div class="warning">
                                <strong>⚠️ Important Security Notice</strong>
                                <p>Please change your password immediately after your first login for security purposes. This temporary password should not be shared with anyone.</p>
                            </div>
                            <p style="margin-top: 30px; color: #6b7280;">If you have any questions or need assistance, please contact your CSEC administrator.</p>
                        </div>

                        <div class="footer">
                            <div class="csec-badge">CSEC Bootcamp System</div>
                            <p style="margin-top: 15px;">This is an automated message from CSEC. Please do not reply to this email.</p>
                            <p>&copy; ${new Date().getFullYear()} CSEC Bootcamp Management System. All rights reserved.</p>
                        </div>
                    </div>
                </body>
                </html>
            `,
    });
    const populated = await User.findById(created._id).populate("divisions");
    return sendResponse(res, {
      status: 201,
      success: true,
      data: publicUser(populated),
      message:
        "User created successfully. A password has been sent to the user's email.",
    });
  } catch (err : any) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0] || "field";
      return sendError(res, {
        status: 409,
        error: "Conflict",
        message: `A user with this ${field} already exists.`,
      });
    }
    throw err;
  }
}

export async function listUsers(req: Request, res: Response) {
  const role = typeof req.query.role === "string" ? req.query.role : undefined;
  const division =
    typeof req.query.division === "string" ? req.query.division : undefined;
  const status =
    typeof req.query.status === "string" ? req.query.status : undefined;
  const search =
    typeof req.query.search === "string" ? req.query.search : undefined;

  const page = typeof req.query.page === "string" ? req.query.page : "1";
  const limit = typeof req.query.limit === "string" ? req.query.limit : "20";

  const filter: Record<string, any> = {};

  // 1. Role Filtering
  if (role && role.trim() !== "") {
    if (!ROLES.includes(role as Role)) {
      return sendError(res, {
        status: 400,
        error: "Validation Error",
        message: `role query must be one of: ${ROLES.join(", ")}.`,
      });
    }
    filter.role = role;
  }

  // 2. Status Filtering
  if (status && status.trim() !== "") {
    if (!STATUSES.includes(status as Status)) {
      return sendError(res, {
        status: 400,
        error: "Validation Error",
        message: `status query must be one of: ${STATUSES.join(", ")}.`,
      });
    }
    filter.status = status;
  }

  // 3. Merged Division Logic
  if (division && division.trim() !== "") {
    const rawDivision = division.trim();
    let resolvedId: any = null;

    if (mongoose.isValidObjectId(rawDivision)) {
      // Look up division directly by MongoDB ObjectId
      const d = await Division.findById(rawDivision).lean();
      if (!d) {
        return sendError(res, {
          status: 400,
          error: "Validation Error",
          message: "Invalid division id.",
        });
      }
      resolvedId = d._id;
    } else {
      // Fallback: Look up division by text Name matching
      const byName = await Division.findOne({ name: rawDivision }).lean();
      if (!byName) {
        return sendResponse(res, {
          status: 200,
          success: true,
          data: [] as any,
          pagination: {
            total: 0,
            page: Math.max(1, parseInt(page, 10) || 1),
            limit: Math.max(1, Math.min(100, parseInt(limit, 10) || 20)),
            totalPages: 0,
          },
          message: "No users found for the given division filter.",
        } as any);
      }
      resolvedId = byName._id;
    }

    // Apply the extracted database ID directly to the query filter
    filter.divisions = resolvedId;
  }

  // 4. Search Filter
  let searchFilter = {};
  if (search && search.trim() !== "") {
    const searchStr = search.trim();
    if (searchStr.includes(" ")) {
      const [first, ...rest] = searchStr.split(" ");
      const last = rest.join(" ");
      searchFilter = {
        $or: [
          { username: { $regex: searchStr, $options: "i" } },
          {
            $and: [
              { firstName: { $regex: first, $options: "i" } },
              { lastName: { $regex: last, $options: "i" } },
            ],
          },
        ],
      };
    } else {
      searchFilter = {
        $or: [
          { username: { $regex: searchStr, $options: "i" } },
          { firstName: { $regex: searchStr, $options: "i" } },
          { lastName: { $regex: searchStr, $options: "i" } },
        ],
      };
    }
  }

  // 5. Pagination Math
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const finalFilter =
    Object.keys(searchFilter).length > 0
      ? { ...filter, ...searchFilter }
      : filter;

  // 6. Database Execution
  const total = await User.countDocuments(finalFilter);
  const users = await User.find(finalFilter)
    .populate("divisions")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum)
    .lean();

  // 7. Sanitization
  for (const u of users) {
    delete (u as any).password;
    delete (u as any).refreshToken;
  }

  return sendResponse(res, {
    status: 200,
    success: true,
    data: users as any,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
    message: "Users fetched successfully.",
  } as any);
}

export async function getUserById(req: Request, res: Response) {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  if (!mongoose.isValidObjectId(id)) {
    return sendError(res, {
      status: 400,
      error: "Validation Error",
      message: "Invalid user id.",
    });
  }
  const user = await User.findById(id).populate("divisions").lean();
  if (!user) {
    return sendError(res, {
      status: 404,
      error: "Not Found",
      message: "User not found.",
    });
  }
  delete (user as any).password;
  delete (user as any).refreshToken;
  return sendResponse(res, {
    status: 200,
    success: true,
    data: user as any,
    message: "User fetched successfully.",
  });
}

export async function updateUser(req: Request, res: Response) {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  if (!mongoose.isValidObjectId(id)) {
    return sendError(res, {
      status: 400,
      error: "Validation Error",
      message: "Invalid user id.",
    });
  }

  const body = req.body ?? {};
  const allowed = [
    "firstName",
    "lastName",
    "username",
    "email",
    "password",
    "role",
    "divisions",
    "status",
  ];
  const updates: Record<string, any> = {};
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      updates[key] = body[key];
    }
  }

  if (Object.keys(updates).length === 0) {
    return sendError(res, {
      status: 400,
      error: "Validation Error",
      message: "Provide at least one field to update.",
    });
  }

  if (updates.role !== undefined && !ROLES.includes(updates.role)) {
    return sendError(res, {
      status: 400,
      error: "Validation Error",
      message: `role must be one of: ${ROLES.join(", ")}.`,
    });
  }
  if (updates.status !== undefined && !STATUSES.includes(updates.status)) {
    return sendError(res, {
      status: 400,
      error: "Validation Error",
      message: `status must be one of: ${STATUSES.join(", ")}.`,
    });
  }
  if (updates.divisions !== undefined) {
    if (!Array.isArray(updates.divisions)) {
      return sendError(res, {
        status: 400,
        error: "Validation Error",
        message: "divisions must be an array of division ObjectIds.",
      });
    }
    for (const did of updates.divisions) {
      if (!mongoose.isValidObjectId(did)) {
        return sendError(res, {
          status: 400,
          error: "Validation Error",
          message: "Each division must be a valid MongoDB ObjectId.",
        });
      }
    }
    const count = await Division.countDocuments({
      _id: {
        $in: updates.divisions.map((x) => new mongoose.Types.ObjectId(x)),
      },
    });
    if (count !== updates.divisions.length) {
      return sendError(res, {
        status: 400,
        error: "Validation Error",
        message: "One or more division ids do not exist.",
      });
    }
  }
  if (updates.email !== undefined) {
    updates.email = String(updates.email).trim().toLowerCase();
  }
  if (updates.username !== undefined) {
    updates.username = String(updates.username).trim();
  }
  if (updates.firstName !== undefined) {
    updates.firstName = String(updates.firstName).trim();
  }
  if (updates.lastName !== undefined) {
    updates.lastName = String(updates.lastName).trim();
  }
  if (updates.password !== undefined) {
    updates.password = await bcrypt.hash(
      String(updates.password),
      BCRYPT_ROUNDS,
    );
  }

  try {
    const user = await User.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true },
    ).populate("divisions");
    if (!user) {
      return sendError(res, {
        status: 404,
        error: "Not Found",
        message: "User not found.",
      });
    }
    return sendResponse(res, {
      status: 200,
      success: true,
      data: publicUser(user),
      message: "User updated successfully.",
    });
  } catch (err: any) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0] || "field";
      return sendError(res, {
        status: 409,
        error: "Conflict",
        message: `A user with this ${field} already exists.`,
      });
    }
    throw err;
  }
}

export async function deleteUser(req: Request, res: Response) {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  if (!mongoose.isValidObjectId(id)) {
    return sendError(res, {
      status: 400,
      error: "Validation Error",
      message: "Invalid user id.",
    });
  }

  const deletedUser = await User.findByIdAndDelete(id).lean();
  if (!deletedUser) {
    return sendError(res, {
      status: 404,
      error: "Not Found",
      message: "User not found.",
    });
  }

  return sendResponse(res, {
    status: 200,
    success: true,
    data: { id } as any,
    message: "User deleted successfully.",
  });
}

export async function updateStatus(req: Request, res: Response) {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { status } = req.body;
  if (!mongoose.isValidObjectId(id)) {
    return sendError(res, {
      status: 400,
      error: "Validation Error",
      message: "Invalid user id.",
    });
  }

  if (!STATUSES.includes(status as Status)) {
    return sendError(res, {
      status: 400,
      error: "Validation Error",
      message: `status must be one of: ${STATUSES.join(", ")}.`,
    });
  }

  const user = await User.findByIdAndUpdate(
    id,
    { $set: { status } },
    { new: true, runValidators: true },
  );
  if (!user)
    return sendError(res, {
      status: 404,
      error: "Not Found",
      message: "User not found.",
    });

  return sendResponse(res, {
    status: 200,
    success: true,
    data: publicUser(user),
    message: "User status updated successfully.",
  });
}

const createUserByInstructorSchema = z.object({
  firstName: z.string().min(2, "firstName is required."),
  lastName: z.string().min(2, "lastName is required."),
  username: z.string().min(3, "username is required."),
  email: z.string().email("Invalid email address."),
  bootcampId: z.string().min(1, "Bootcamp ID is required."),
});

export async function createUserByInstructor(req: Request, res: Response) {
  const parseResult = createUserByInstructorSchema.safeParse(req.body ?? {});
  if (!parseResult.success) {
    const error = parseResult.error.issues[0];
    return sendError(res, {
      status: 400,
      error: "Validation Error",
      message: error.message,
    });
  }
  const { firstName, lastName, username, email, bootcampId } = parseResult.data;

  const randomPassword = generateRandomPassword(12);

  // Validate bootcamp exists
  const bootcamp = await Bootcamp.findById(bootcampId);
  if (!bootcamp) {
    return sendError(res, {
      status: 404,
      error: "Not Found",
      message: "Bootcamp not found.",
    });
  }

  try {
    const passwordHash = await bcrypt.hash(
      String(randomPassword),
      BCRYPT_ROUNDS,
    );
    const created = await User.create({
      firstName: String(firstName).trim(),
      lastName: String(lastName).trim(),
      username: String(username).trim(),
      email: String(email).trim().toLowerCase(),
      password: passwordHash,
      role: "Student",
      divisions: [], // Keep divisions empty - it's optional
      status: "Active",
    });

    // Enroll user in bootcamp
    await Enrollment.create({
      bootcamp: bootcampId,
      student: created._id,
      status: "active",
      joinedAt: new Date(),
    } as any);

    // Send email with password
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: `Welcome to ${bootcamp.name} - CSEC Bootcamp`,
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
                                background: linear-gradient(135deg, #1f2937 0%, #374151 100%);
                                color: white;
                                padding: 40px 30px;
                                text-align: center;
                            }
                            .logo {
                                font-size: 24px;
                                font-weight: bold;
                                margin-bottom: 10px;
                                letter-spacing: 2px;
                            }
                            .header h1 {
                                margin: 10px 0 0 0;
                                font-size: 28px;
                            }
                            .header p {
                                margin: 10px 0 0 0;
                                opacity: 0.9;
                            }
                            .content {
                                padding: 40px 30px;
                            }
                            .greeting {
                                font-size: 18px;
                                color: #1f2937;
                                margin-bottom: 20px;
                            }
                            .bootcamp-badge {
                                background: linear-gradient(135deg, #059669 0%, #10b981 100%);
                                color: white;
                                padding: 15px 25px;
                                border-radius: 8px;
                                text-align: center;
                                margin: 25px 0;
                                font-size: 18px;
                                font-weight: bold;
                            }
                            .credentials-box {
                                background: #f9fafb;
                                border: 2px solid #e5e7eb;
                                border-radius: 8px;
                                padding: 25px;
                                margin: 25px 0;
                            }
                            .credentials-box h3 {
                                margin-top: 0;
                                color: #1f2937;
                                font-size: 18px;
                                margin-bottom: 20px;
                            }
                            .credential-item {
                                margin: 15px 0;
                                padding: 12px;
                                background: white;
                                border-radius: 6px;
                                border-left: 4px solid #1f2937;
                            }
                            .credential-label {
                                font-weight: bold;
                                color: #6b7280;
                                font-size: 12px;
                                text-transform: uppercase;
                                letter-spacing: 0.5px;
                                display: block;
                                margin-bottom: 5px;
                            }
                            .credential-value {
                                font-family: 'Courier New', monospace;
                                font-size: 16px;
                                color: #059669;
                                font-weight: bold;
                                word-break: break-all;
                            }
                            .button {
                                display: inline-block;
                                background: #1f2937;
                                color: white !important;
                                padding: 14px 40px;
                                text-decoration: none;
                                border-radius: 6px;
                                margin: 25px 0;
                                font-weight: bold;
                                font-size: 16px;
                                transition: background 0.3s;
                            }
                            .button:hover {
                                background: #374151;
                            }
                            .warning {
                                background: #fef3c7;
                                border-left: 4px solid #f59e0b;
                                padding: 15px 20px;
                                margin: 25px 0;
                                border-radius: 6px;
                            }
                            .warning strong {
                                color: #92400e;
                                display: block;
                                margin-bottom: 5px;
                            }
                            .warning p {
                                margin: 0;
                                color: #78350f;
                            }
                            .footer {
                                background: #f9fafb;
                                text-align: center;
                                padding: 30px;
                                color: #6b7280;
                                font-size: 14px;
                                border-top: 1px solid #e5e7eb;
                            }
                            .footer p {
                                margin: 5px 0;
                            }
                        </style>
                    </head>
                    <body>
                        <div class="container">
                            <div class="header">
                                <div class="logo">CSEC</div>
                                <h1>Welcome to Your Bootcamp!</h1>
                                <p>You've been enrolled in a new program</p>
                            </div>

                            <div class="content">
                                <p class="greeting">Hello <strong>${firstName} ${lastName}</strong>,</p>

                                <p>Great news! You've been enrolled in:</p>

                                <div class="bootcamp-badge">
                                    🎓 ${bootcamp.name}
                                </div>

                                <p>Your account has been created in the CSEC Bootcamp Management System. Use the credentials below to access the platform and start your learning journey:</p>

                                <div class="credentials-box">
                                    <h3>🔐 Your Login Credentials</h3>

                                    <div class="credential-item">
                                        <span class="credential-label">Email Address</span>
                                        <span class="credential-value">${email}</span>
                                    </div>

                                    <div class="credential-item">
                                        <span class="credential-label">Username</span>
                                        <span class="credential-value">${username}</span>
                                    </div>

                                    <div class="credential-item">
                                        <span class="credential-label">Temporary Password</span>
                                        <span class="credential-value">${randomPassword}</span>
                                    </div>
                                </div>

                                <div class="warning">
                                    <strong>⚠️ Important Security Notice</strong>
                                    <p>Please change your password immediately after your first login. This temporary password should not be shared with anyone.</p>
                                </div>
                                <p style="margin-top: 30px; color: #6b7280; font-size: 14px;">
                                    Once logged in, you'll be able to view your bootcamp schedule, track attendance, and access all course materials.
                                </p>
                            </div>

                            <div class="footer">
                                <p><strong>CSEC Bootcamp Management System</strong></p>
                                <p>Empowering the next generation of tech professionals</p>
                                <p>&copy; ${new Date().getFullYear()} CSEC. All rights reserved.</p>
                            </div>
                        </div>
                    </body>
                    </html>
                `,
      });
    } catch (emailError) {
      console.error("Failed to send email:", emailError);
    }

    const populated = await User.findById(created._id).populate("divisions");
    return sendResponse(res, {
      status: 201,
      success: true,
      data: publicUser(populated),
      message:
        "User created and enrolled in bootcamp successfully. Password sent to email.",
    });
  } catch (err: any) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0] || "field";
      return sendError(res, {
        status: 409,
        error: "Conflict",
        message: `A user with this ${field} already exists.`,
      });
    }
    throw err;
  }
}
