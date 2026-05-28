"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDivision = createDivision;
exports.updateDivision = updateDivision;
exports.getDivisionById = getDivisionById;
exports.listDivisionsWithStats = listDivisionsWithStats;
exports.getDivisionStatistics = getDivisionStatistics;
exports.deleteDivision = deleteDivision;
exports.reactivateDivision = reactivateDivision;
const mongoose_1 = __importDefault(require("mongoose"));
const Division_model_1 = __importDefault(require("../models/Division.model"));
const Bootcamp_model_1 = __importDefault(require("../models/Bootcamp.model"));
const User_model_1 = __importDefault(require("../models/User.model"));
// create a new division
async function createDivision(payload) {
    return Division_model_1.default.create(payload);
}
// update division
async function updateDivision(id, updates) {
    const updated = await Division_model_1.default.findByIdAndUpdate(id, updates, {
        new: true,
        runValidators: true,
    });
    return updated;
}
// Get a division by its id
async function getDivisionById(id) {
    return Division_model_1.default.findById(id);
}
// list divisions
async function listDivisionsWithStats() {
    return Division_model_1.default.aggregate([
        { $sort: { name: 1 } },
        // students (via enrollment → bootcamp → division)
        {
            $lookup: {
                from: "enrollments",
                let: { divisionId: "$_id" },
                pipeline: [
                    {
                        $lookup: {
                            from: "bootcamps",
                            localField: "bootcamp",
                            foreignField: "_id",
                            as: "bootcampData",
                        },
                    },
                    { $unwind: "$bootcampData" },
                    {
                        $match: {
                            $expr: {
                                $eq: ["$bootcampData.division_id", "$$divisionId"],
                            },
                        },
                    },
                    { $group: { _id: "$student" } },
                    { $count: "count" },
                ],
                as: "students",
            },
        },
        // sessions
        {
            $lookup: {
                from: "sessions",
                let: { divisionId: "$_id" },
                pipeline: [
                    {
                        $match: {
                            $expr: { $eq: ["$division", "$$divisionId"] },
                        },
                    },
                    { $count: "count" },
                ],
                as: "sessions",
            },
        },
        // groups (via bootcamp → division)
        {
            $lookup: {
                from: "groups",
                let: { divisionId: "$_id" },
                pipeline: [
                    {
                        $lookup: {
                            from: "bootcamps",
                            localField: "bootcamp",
                            foreignField: "_id",
                            as: "bootcampData",
                        },
                    },
                    { $unwind: "$bootcampData" },
                    {
                        $match: {
                            $expr: {
                                $eq: ["$bootcampData.division_id", "$$divisionId"],
                            },
                        },
                    },
                    { $count: "count" },
                ],
                as: "groups",
            },
        },
        // resources (via bootcamp → division)
        {
            $lookup: {
                from: "resources",
                let: { divisionId: "$_id" },
                pipeline: [
                    {
                        $lookup: {
                            from: "bootcamps",
                            localField: "bootcamp",
                            foreignField: "_id",
                            as: "bootcampData",
                        },
                    },
                    { $unwind: "$bootcampData" },
                    {
                        $match: {
                            $expr: {
                                $eq: ["$bootcampData.division_id", "$$divisionId"],
                            },
                        },
                    },
                    { $count: "count" },
                ],
                as: "resources",
            },
        },
        // ✅ NEW: bootcamps per division (SIMPLE + DIRECT)
        {
            $lookup: {
                from: "bootcamps",
                let: { divisionId: "$_id" },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $eq: ["$division_id", "$$divisionId"],
                            },
                        },
                    },
                    { $count: "count" },
                ],
                as: "bootcamps",
            },
        },
        // flatten counts
        {
            $addFields: {
                studentCount: {
                    $ifNull: [{ $arrayElemAt: ["$students.count", 0] }, 0],
                },
                sessionCount: {
                    $ifNull: [{ $arrayElemAt: ["$sessions.count", 0] }, 0],
                },
                groupCount: {
                    $ifNull: [{ $arrayElemAt: ["$groups.count", 0] }, 0],
                },
                resourceCount: {
                    $ifNull: [{ $arrayElemAt: ["$resources.count", 0] }, 0],
                },
                bootcampCount: {
                    $ifNull: [{ $arrayElemAt: ["$bootcamps.count", 0] }, 0],
                },
            },
        },
        // final response shape
        {
            $project: {
                name: 1,
                description: 1,
                studentCount: 1,
                sessionCount: 1,
                groupCount: 1,
                resourceCount: 1,
                bootcampCount: 1,
                isDeleted: 1,
                deletedAt: 1,
                createdAt: 1,
                updatedAt: 1,
            },
        },
    ]).exec();
}
// Fetch number of bootcamps and total lead instructors in a given division
async function getDivisionStatistics(divisionId) {
    // Count bootcamps in the division (using division_id)
    const bootcampCount = await Bootcamp_model_1.default.countDocuments({ division_id: divisionId });
    // Find all bootcamps in the division
    const bootcamps = await Bootcamp_model_1.default.find({ division_id: divisionId }, 'leadInstructor');
    // Get all unique lead instructor IDs (filter out nulls)
    const leadInstructorIds = bootcamps
        .map(b => b.leadInstructor)
        .filter(id => !!id);
    // Count unique lead instructors
    const uniqueLeadInstructorCount = new Set(leadInstructorIds.map(id => id.toString())).size;
    // Count students in the division
    const studentCount = await User_model_1.default.countDocuments({
        divisions: divisionId,
        role: 'Student'
    });
    return {
        bootcampCount,
        leadInstructorCount: uniqueLeadInstructorCount,
        studentCount
    };
}
// delete division
async function deleteDivision(id) {
    return Division_model_1.default.findOneAndUpdate({
        _id: new mongoose_1.default.Types.ObjectId(id),
        isDeleted: false,
    }, {
        $set: {
            isDeleted: true,
            deletedAt: new Date(),
        },
    }, { new: true });
}
// reactivate division
async function reactivateDivision(id) {
    return Division_model_1.default.findOneAndUpdate({
        _id: new mongoose_1.default.Types.ObjectId(id),
        isDeleted: true,
    }, {
        $set: {
            isDeleted: false,
        },
        $unset: {
            deletedAt: "",
        },
    }, { new: true });
}
