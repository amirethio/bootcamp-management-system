"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDivisionHandler = createDivisionHandler;
exports.listDivisions = listDivisions;
exports.updateDivisionHandler = updateDivisionHandler;
exports.getDivisionStatisticsHandler = getDivisionStatisticsHandler;
exports.getDivisionDetail = getDivisionDetail;
exports.deleteDivisionHandler = deleteDivisionHandler;
exports.reactivateDivisionHandler = reactivateDivisionHandler;
const mongoose_1 = __importDefault(require("mongoose"));
const Division_model_1 = __importDefault(require("../models/Division.model"));
const response_1 = require("../utils/response");
const division_validation_1 = require("../validators/division.validation");
const zod_1 = require("zod");
const division_service_1 = require("../services/division.service");
// create a new division
async function createDivisionHandler(req, res, next) {
    try {
        const value = division_validation_1.createDivisionSchema.parse(req.body);
        const created = await (0, division_service_1.createDivision)(value);
        return (0, response_1.sendResponse)(res, {
            status: 201,
            success: true,
            data: created,
            message: "Division created successfully.",
        });
    }
    catch (err) {
        if (err?.code === 11000) {
            return (0, response_1.sendError)(res, {
                status: 409,
                error: "Conflict",
                message: "A division with this name already exists.",
            });
        }
        if (err instanceof zod_1.ZodError) {
            return res.status(400).json({
                error: "Validation Error",
                message: "Invalid input data. Please check required fields and formats.",
            });
        }
        return next(err);
    }
}
// list divisions
async function listDivisions(req, res, next) {
    try {
        const divisions = await (0, division_service_1.listDivisionsWithStats)();
        if (!divisions || divisions.length === 0) {
            return (0, response_1.sendResponse)(res, {
                status: 200,
                success: true,
                data: [],
                message: "No divisions found.",
            });
        }
        return (0, response_1.sendResponse)(res, {
            status: 200,
            success: true,
            data: divisions,
            message: "Divisions fetched successfully.",
        });
    }
    catch (err) {
        return next(err);
    }
}
// update a division
async function updateDivisionHandler(req, res, next) {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        if (!mongoose_1.default.isValidObjectId(id)) {
            return (0, response_1.sendError)(res, {
                status: 400,
                error: "Validation Error",
                message: "Invalid division id.",
            });
        }
        const value = division_validation_1.updateDivisionSchema.parse(req.body);
        const updated = await (0, division_service_1.updateDivision)(id, value);
        if (!updated) {
            return (0, response_1.sendError)(res, {
                status: 404,
                error: "Not Found",
                message: "Division not found.",
            });
        }
        return (0, response_1.sendResponse)(res, {
            status: 200,
            success: true,
            data: updated,
            message: "Division updated successfully.",
        });
    }
    catch (err) {
        if (err?.code === 11000) {
            return (0, response_1.sendError)(res, {
                status: 409,
                error: "Conflict",
                message: "A division with this name already exists.",
            });
        }
        if (err instanceof zod_1.ZodError) {
            return res.status(400).json({
                error: "Validation Error",
                message: "Invalid input data. Please check required fields and formats.",
            });
        }
        return next(err);
    }
}
// get single division detail
// get division statistics
async function getDivisionStatisticsHandler(req, res, next) {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        if (!mongoose_1.default.isValidObjectId(id)) {
            return (0, response_1.sendError)(res, {
                status: 400,
                error: "Validation Error",
                message: "Invalid division id.",
            });
        }
        const exists = await Division_model_1.default.exists({ _id: id });
        if (!exists) {
            return (0, response_1.sendError)(res, {
                status: 404,
                error: "Not Found",
                message: "Division not found.",
            });
        }
        const stats = await (0, division_service_1.getDivisionStatistics)(id);
        return (0, response_1.sendResponse)(res, {
            status: 200,
            success: true,
            data: stats,
            message: "Division statistics fetched successfully.",
        });
    }
    catch (err) {
        return next(err);
    }
}
async function getDivisionDetail(req, res, next) {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        // validate id format
        if (!mongoose_1.default.isValidObjectId(id)) {
            return (0, response_1.sendError)(res, {
                status: 400,
                error: "Validation Error",
                message: "Invalid division id.",
            });
        }
        const division = await (0, division_service_1.getDivisionById)(id);
        //   if division not found
        if (!division) {
            return (0, response_1.sendError)(res, {
                status: 404,
                error: "Not Found",
                message: "Division not found.",
            });
        }
        return (0, response_1.sendResponse)(res, {
            status: 200,
            success: true,
            data: division,
            message: "Division fetched successfully.",
        });
    }
    catch (err) {
        return next(err);
    }
}
//delete division
async function deleteDivisionHandler(req, res, next) {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        if (!mongoose_1.default.isValidObjectId(id)) {
            return (0, response_1.sendError)(res, {
                status: 400,
                error: "Validation Error",
                message: "Invalid division id.",
            });
        }
        const deleted = await (0, division_service_1.deleteDivision)(id);
        if (!deleted) {
            return (0, response_1.sendError)(res, {
                status: 404,
                error: "Not Found",
                message: "Division not found.",
            });
        }
        return (0, response_1.sendResponse)(res, {
            status: 200,
            success: true,
            data: deleted,
            message: "Division deleted successfully.",
        });
    }
    catch (err) {
        return next(err);
    }
}
//reactivate division
async function reactivateDivisionHandler(req, res, next) {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        if (!mongoose_1.default.isValidObjectId(id)) {
            return (0, response_1.sendError)(res, {
                status: 400,
                error: "Validation Error",
                message: "Invalid division id.",
            });
        }
        const reactivated = await (0, division_service_1.reactivateDivision)(id);
        if (!reactivated) {
            return (0, response_1.sendError)(res, {
                status: 404,
                error: "Not Found",
                message: "Division not found or already active.",
            });
        }
        return (0, response_1.sendResponse)(res, {
            status: 200,
            success: true,
            data: reactivated,
            message: "Division reactivated successfully.",
        });
    }
    catch (err) {
        return next(err);
    }
}
