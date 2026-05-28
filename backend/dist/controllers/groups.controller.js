"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAvailableStudents = exports.updateGroup = exports.getGroupDetails = exports.getAllGroups = exports.deleteGroup = exports.getMyGroup = exports.removeStudent = exports.addGroupMembers = exports.createGroup = void 0;
const zod_1 = require("zod");
const Group_model_1 = __importDefault(require("../models/Group.model"));
const groupMember_model_1 = __importDefault(require("../models/groupMember.model"));
const User_model_1 = __importDefault(require("../models/User.model"));
const Enrollment_model_1 = __importDefault(require("../models/Enrollment.model"));
const createGroupSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, "group name is required").trim(),
    description: zod_1.z.string().optional(),
    members: zod_1.z.array(zod_1.z.string()).optional(),
});
const addGroupMembersSchema = zod_1.z.object({
    members: zod_1.z.array(zod_1.z.string()).min(1, "members are required"),
});
const updateGroupSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, "group name is required").trim().optional(),
    description: zod_1.z.string().optional(),
    members: zod_1.z.array(zod_1.z.string()).optional(),
});
const createGroup = async (req, res) => {
    console.log("its inside create group");
    try {
        const validatedData = createGroupSchema.parse(req.body);
        const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
        //  Create Group
        const group = await Group_model_1.default.create({
            name: validatedData.name,
            bootcamp: bootcampId,
            description: validatedData.description,
        });
        // Add members if provided
        if (validatedData.members && validatedData.members.length > 0) {
            // Verify all members are enrolled in the bootcamp
            const enrollments = await Enrollment_model_1.default.find({
                bootcamp: bootcampId,
                student: { $in: validatedData.members },
            });
            const enrolledIds = enrollments.map((e) => e.student.toString());
            const notEnrolled = validatedData.members.filter((id) => !enrolledIds.includes(id.toString()));
            if (notEnrolled.length > 0) {
                // Delete the group if members can't be added
                await Group_model_1.default.findByIdAndDelete(group._id);
                return res.status(403).json({
                    error: "Enrollment Error",
                    message: "Some users are not part of the bootcamp",
                });
            }
            // Check if any members already belong to another group
            const existing = await groupMember_model_1.default.find({
                bootcamp: bootcampId,
                user: { $in: validatedData.members },
            });
            if (existing.length > 0) {
                // Delete the group if members are already in another group
                await Group_model_1.default.findByIdAndDelete(group._id);
                return res.status(400).json({
                    error: "Validation Error",
                    message: "Some users already belong to a group in this bootcamp",
                });
            }
            // Add all members to the group
            const memberDocs = validatedData.members.map((userId) => ({
                group: group._id,
                user: userId,
                bootcamp: bootcampId,
            }));
            await groupMember_model_1.default.insertMany(memberDocs);
        }
        return res.status(201).json({
            success: true,
            data: group,
            message: "Group created successfully",
        });
    }
    catch (error) {
        console.log(error);
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({
                error: "Validation Error",
                message: error.issues[0].message,
            });
        }
        return res.status(500).json({
            error: "Internal Server Error",
            message: error.message,
        });
    }
};
exports.createGroup = createGroup;
const addGroupMembers = async (req, res) => {
    try {
        const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
        const groupId = Array.isArray(req.params.groupId) ? req.params.groupId[0] : req.params.groupId;
        const userId = req.user.id;
        const validatedData = addGroupMembersSchema.parse(req.body);
        // check bootcamp membership
        const enrollments = await Enrollment_model_1.default.find({
            bootcamp: bootcampId,
            student: { $in: validatedData.members },
        });
        const enrolledIds = enrollments.map((e) => e.student.toString());
        const notEnrolled = validatedData.members.filter((id) => !enrolledIds.includes(id.toString()));
        if (notEnrolled.length > 0) {
            return res.status(403).json({
                error: "enrolment",
                message: "Some users are not part of the bootcamp",
            });
        }
        if (!enrollments) {
            return res.status(403).json({
                error: "enrolment",
                message: "you are not part of the bootcamp",
            });
        }
        // prevent duplicate
        const existing = await groupMember_model_1.default.find({
            bootcamp: bootcampId,
            user: { $in: validatedData.members },
        });
        if (existing.length > 0) {
            return res.status(400).json({
                error: "Validation Error",
                message: "Some users already belong to a group in this bootcamp",
            });
        }
        if (existing.length > 0) {
            return res.status(400).json({
                error: "Validation Error",
                message: "Some users are already in this group",
            });
        }
        // check group exist
        const group = await Group_model_1.default.findOne({
            _id: groupId,
            bootcamp: bootcampId,
        });
        if (!group) {
            return res.status(404).json({
                error: "Not Found",
                message: "Group not found in this bootcamp",
            });
        }
        // validate user exist
        const users = await User_model_1.default.find({
            _id: { $in: validatedData.members },
        });
        if (users.length !== validatedData.members.length) {
            return res.status(400).json({
                error: "Validation Error",
                message: "One or more user IDs are invalid",
            });
        }
        // construct and add
        const membersToInsert = validatedData.members.map((userId) => ({
            group: groupId,
            bootcamp: bootcampId,
            user: userId,
            mentors: [],
        }));
        await groupMember_model_1.default.insertMany(membersToInsert);
        return res.status(201).json({
            success: true,
            message: "Members added successfully",
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({
                error: "Validation Error",
                message: error.issues[0].message,
            });
        }
        return res.status(500).json({
            error: "Internal Server Error",
            message: error.message,
        });
    }
};
exports.addGroupMembers = addGroupMembers;
const removeStudent = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    const groupId = Array.isArray(req.params.groupId) ? req.params.groupId[0] : req.params.groupId;
    const studentId = Array.isArray(req.params.studentId) ? req.params.studentId[0] : req.params.studentId;
    try {
        const group = await Group_model_1.default.findOne({
            _id: groupId,
            bootcamp: bootcampId,
        });
        if (!group) {
            return res.status(404).json({
                error: "Not Found",
                message: "Group not found in this bootcamp",
            });
        }
        const groupMember = await groupMember_model_1.default.findOne({
            group: groupId,
            bootcamp: bootcampId,
            user: studentId,
        });
        if (!groupMember) {
            return res.status(404).json({
                error: "Not Found",
                message: "User not found in this group",
            });
        }
        await groupMember_model_1.default.deleteOne({
            group: groupId,
            bootcamp: bootcampId,
            user: studentId,
        });
        return res.status(200).json({
            success: true,
            message: "User removed successfully",
        });
    }
    catch (error) {
        return res.status(500).json({
            error: "Internal Server Error",
            message: error.message,
        });
    }
};
exports.removeStudent = removeStudent;
const getMyGroup = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    const userId = req.user.id;
    try {
        const membership = await groupMember_model_1.default.findOne({
            bootcamp: bootcampId,
            user: userId,
        }).populate("group");
        if (!membership) {
            return res.status(404).json({
                error: "Not Found",
                message: "You are not assigned to any group in this bootcamp",
            });
        }
        return res.status(200).json({
            success: true,
            data: {
                group: membership.group,
                bootcamp: bootcampId,
            },
        });
    }
    catch (error) {
        return res.status(500).json({
            error: "Internal Server Error",
            message: error.message,
        });
    }
};
exports.getMyGroup = getMyGroup;
const deleteGroup = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    const groupId = Array.isArray(req.params.groupId) ? req.params.groupId[0] : req.params.groupId;
    try {
        // check group exist
        const group = await Group_model_1.default.findOne({
            _id: groupId,
            bootcamp: bootcampId,
        });
        if (!group) {
            return res.status(404).json({
                error: "Not Found",
                message: "Group not found in this bootcamp",
            });
        }
        // delete members then group
        await groupMember_model_1.default.deleteMany({
            group: groupId,
            bootcamp: bootcampId,
        });
        await Group_model_1.default.deleteOne({ _id: groupId });
        return res.status(200).json({
            success: true,
            message: "Group and its members deleted successfully",
        });
    }
    catch (error) {
        return res.status(500).json({
            error: "Internal Server Error",
            message: error.message,
        });
    }
};
exports.deleteGroup = deleteGroup;
const getAllGroups = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    try {
        const groups = await Group_model_1.default.find({ bootcamp: bootcampId });
        return res.status(200).json({
            success: true,
            data: groups,
        });
    }
    catch (error) {
        return res.status(500).json({
            error: "Internal Server Error",
            message: error.message,
        });
    }
};
exports.getAllGroups = getAllGroups;
// get group detail with members
const getGroupDetails = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    const groupId = Array.isArray(req.params.groupId) ? req.params.groupId[0] : req.params.groupId;
    try {
        // check group exist
        const group = await Group_model_1.default.findOne({
            _id: groupId,
            bootcamp: bootcampId,
        });
        if (!group) {
            return res.status(404).json({
                error: "Not Found",
                message: "Group not found in this bootcamp",
            });
        }
        // fetch members
        const members = await groupMember_model_1.default.find({
            group: groupId,
            bootcamp: bootcampId,
        }).populate("user", "name email role firstName");
        return res.status(200).json({
            success: true,
            data: {
                group,
                members,
            },
        });
    }
    catch (error) {
        return res.status(500).json({
            error: "Internal Server Error",
            message: error.message,
        });
    }
};
exports.getGroupDetails = getGroupDetails;
const updateGroup = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    const groupId = Array.isArray(req.params.groupId) ? req.params.groupId[0] : req.params.groupId;
    try {
        // check group exist and update
        const validatedData = updateGroupSchema.parse(req.body);
        if (validatedData.members) {
            const enrollments = await Enrollment_model_1.default.find({
                bootcamp: bootcampId,
                student: { $in: validatedData.members },
            });
            const enrolledIds = enrollments.map((e) => e.student.toString());
            const notEnrolled = validatedData.members.filter((id) => !enrolledIds.includes(id.toString()));
            if (notEnrolled.length > 0) {
                return res.status(403).json({
                    error: "enrolment",
                    message: "Some users are not part of the bootcamp",
                });
            }
        }
        const updatedGroup = await Group_model_1.default.findOneAndUpdate({
            _id: groupId,
            bootcamp: bootcampId,
        }, validatedData, {
            new: true,
            runValidators: true,
        });
        if (!updatedGroup) {
            return res.status(404).json({
                error: "Not Found",
                message: "Group not found in this bootcamp",
            });
        }
        return res.status(200).json({
            success: true,
            data: updatedGroup,
            message: "Group updated successfully",
        });
    }
    catch (error) {
        return res.status(500).json({
            error: "Internal Server Error",
            message: error.message,
        });
    }
};
exports.updateGroup = updateGroup;
const getAvailableStudents = async (req, res) => {
    const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
    try {
        // Get all enrolled students in this bootcamp
        const enrollments = await Enrollment_model_1.default.find({
            bootcamp: bootcampId,
            status: 'active'
        }).populate("student", "firstName lastName email");
        if (!enrollments || enrollments.length === 0) {
            return res.status(200).json({
                success: true,
                data: [],
                message: "No enrolled students found",
            });
        }
        // Get all students who are already in groups in this bootcamp
        const studentsInGroups = await groupMember_model_1.default.find({
            bootcamp: bootcampId,
        }).distinct("user");
        // Convert to Set for faster lookup
        const studentsInGroupsSet = new Set(studentsInGroups.map((id) => id.toString()));
        // Filter out students who are already in groups and extract student objects
        const availableStudents = enrollments
            .filter((enrollment) => enrollment.student != null &&
            !studentsInGroupsSet.has(enrollment.student._id.toString()))
            .map((enrollment) => enrollment.student);
        return res.status(200).json({
            success: true,
            data: availableStudents,
            message: "Available students fetched successfully",
        });
    }
    catch (error) {
        return res.status(500).json({
            error: "Internal Server Error",
            message: error.message,
        });
    }
};
exports.getAvailableStudents = getAvailableStudents;
