"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createResource = createResource;
exports.getResources = getResources;
exports.getResourceById = getResourceById;
exports.downloadResource = downloadResource;
exports.deleteResource = deleteResource;
exports.updateResourceMetaData = updateResourceMetaData;
const Resource_model_1 = __importDefault(require("../models/Resource.model"));
const zod_1 = __importDefault(require("zod"));
const Bootcamp_model_1 = __importDefault(require("../models/Bootcamp.model"));
const Session_model_1 = __importDefault(require("../models/Session.model"));
const path_1 = __importDefault(require("path"));
const createResourceSchema = zod_1.default.object({
    title: zod_1.default.string().min(1, "Title is required."),
    type: zod_1.default.enum(["PDF", "Image", "ZIP", "Link"], "Invalid resource type."),
    url: zod_1.default.string().min(1, "URL or File is required."),
    bootcampId: zod_1.default.string().min(1, "Bootcamp ID is required."),
    sessionId: zod_1.default.string().optional(),
});
// handles upload of all allowed types
async function createResource(req, res) {
    try {
        const { title, type } = req.body;
        const bootcampIdParam = Array.isArray(req.params.bootcampId)
            ? Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId[0]
            : Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
        const sessionIdParam = Array.isArray(req.params.sessionId)
            ? Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId[0]
            : Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId;
        let finalUrl = req.body.url;
        if (req.file) {
            finalUrl = req.file.path.startsWith('http')
                ? req.file.path
                : `/uploads/${req.file.filename}`;
        }
        const parseResult = createResourceSchema.safeParse({
            title,
            type,
            url: finalUrl,
            bootcampId: bootcampIdParam,
            sessionId: sessionIdParam,
        });
        if (!parseResult.success) {
            return res.status(400).json({
                error: "Validation Error",
                message: parseResult.error.issues.map(({ message }) => message).join(" ")
            });
        }
        const bootcamp = await Bootcamp_model_1.default.findById(bootcampIdParam);
        if (!bootcamp) {
            return res.status(404).json({ error: "Not Found", message: "Bootcamp not found." });
        }
        if (sessionIdParam) {
            const session = await Session_model_1.default.findOne({
                _id: sessionIdParam,
                bootcamp: bootcampIdParam,
            });
            if (!session) {
                return res.status(400).json({
                    error: "Validation Error",
                    message: "Session does not belong to this bootcamp.",
                });
            }
        }
        const resource = await Resource_model_1.default.create({
            title,
            type,
            division: bootcamp.division_id,
            url: finalUrl,
            session: sessionIdParam || null,
            uploadedBy: req.user.id,
            bootcamp: bootcampIdParam,
        });
        return res.status(201).json({
            message: "Resource created successfully.",
            resource
        });
    }
    catch (err) {
        console.error("Create Resource Error:", err);
        if (err instanceof Error && err.name === 'CastError') {
            return res.status(400).json({ error: "Invalid ID", message: `Invalid format for ${err.path}` });
        }
        res.status(500).json({
            error: "Internal Server Error",
            message: err instanceof Error ? err.message : String(err),
        });
    }
}
const getResourcesSchema = zod_1.default.object({
    bootcampId: zod_1.default.string().min(1, "Bootcamp ID is required."),
    sessionId: zod_1.default.string().optional(),
});
async function getResources(req, res) {
    const parseResult = getResourcesSchema.safeParse({
        bootcampId: Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId,
        sessionId: Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId,
    });
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(({ message }) => message);
        return res.status(400).json({
            error: "Validation Error",
            message: errors.join(" ")
        });
    }
    try {
        const { bootcampId, sessionId } = parseResult.data;
        const filter = sessionId
            ? { bootcamp: bootcampId, session: sessionId }
            : { bootcamp: bootcampId };
        const resources = await Resource_model_1.default.find(filter)
            .populate("division session uploadedBy")
            .sort({ createdAt: -1 });
        res.status(200).json({
            message: "Resources retrieved successfully.",
            resources
        });
    }
    catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return res.status(500).json({
            error: "Internal Server Error",
            message,
        });
    }
}
const getResourceByIdSchema = zod_1.default.object({
    resourceId: zod_1.default.string().min(1, "Resource ID is required."),
    bootcampId: zod_1.default.string().min(1, "Bootcamp ID is required."),
    sessionId: zod_1.default.string().optional(),
});
async function getResourceById(req, res) {
    const parseResult = getResourceByIdSchema.safeParse({
        resourceId: Array.isArray(req.params.resourceId) ? req.params.resourceId[0] : req.params.resourceId,
        bootcampId: Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId,
        sessionId: Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId,
    });
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(({ message }) => message);
        return res.status(400).json({
            error: "Validation Error",
            message: errors.join(" ")
        });
    }
    try {
        const { resourceId, bootcampId, sessionId } = parseResult.data;
        const filter = sessionId
            ? { _id: resourceId, bootcamp: bootcampId, session: sessionId }
            : { _id: resourceId, bootcamp: bootcampId };
        const resource = await Resource_model_1.default.findOne(filter)
            .populate("division", "name")
            .populate("session", "title")
            .populate("uploadedBy", "firstName lastName email");
        // .populate("division session uploadedBy");
        if (!resource) {
            return res.status(404).json({
                error: "Not Found",
                message: "Resource not found.",
            });
        }
        res.status(200).json({
            message: "Resource retrieved successfully.",
            resource
        });
    }
    catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return res.status(500).json({
            error: "Internal Server Error",
            message,
        });
    }
}
const downloadResourceSchema = zod_1.default.object({
    resourceId: zod_1.default.string().min(1, "Resource ID is required."),
    bootcampId: zod_1.default.string().min(1, "Bootcamp ID is required."),
    sessionId: zod_1.default.string().optional(),
});
async function downloadResource(req, res) {
    const parseResult = downloadResourceSchema.safeParse({
        resourceId: Array.isArray(req.params.resourceId) ? req.params.resourceId[0] : req.params.resourceId,
        bootcampId: Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId,
        sessionId: Array.isArray(req.params.sessionId) ? req.params.sessionId[0] : req.params.sessionId,
    });
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(({ message }) => message);
        return res.status(400).json({
            error: "Validation Error",
            message: errors.join(" ")
        });
    }
    try {
        const { resourceId, bootcampId, sessionId } = parseResult.data;
        const filter = sessionId
            ? { _id: resourceId, bootcamp: bootcampId, session: sessionId }
            : { _id: resourceId, bootcamp: bootcampId };
        const resource = await Resource_model_1.default.findOne(filter);
        if (!resource) {
            return res.status(404).json({
                error: "Not Found",
                message: "Resource not found."
            });
        }
        resource.downloadCount = (resource.downloadCount || 0) + 1;
        await resource.save();
        if (/^https?:\/\//i.test(resource.url)) {
            return res.json({ url: resource.url, downloadCount: resource.downloadCount });
        }
        const filePath = path_1.default.join(process.cwd(), resource.url.replace(/^\//, ''));
        return res.download(filePath, err => {
            if (err) {
                return res.status(404).json({
                    error: "File Not Found",
                    message: "File could not be downloaded."
                });
            }
        });
    }
    catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return res.status(500).json({
            error: "Internal Server Error",
            message,
        });
    }
}
const deleteResourceSchema = zod_1.default.object({
    resourceId: zod_1.default.string().min(1, "Resource ID is required."),
});
async function deleteResource(req, res) {
    const parseResult = deleteResourceSchema.safeParse({
        resourceId: Array.isArray(req.params.resourceId) ? req.params.resourceId[0] : req.params.resourceId,
    });
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(({ message }) => message);
        return res.status(400).json({
            error: "Validation Error",
            message: errors.join(" ")
        });
    }
    try {
        const { resourceId } = parseResult.data;
        const resource = await Resource_model_1.default.findByIdAndDelete(resourceId);
        if (!resource) {
            return res.status(404).json({
                error: "Not Found",
                message: "Resource not found.",
            });
        }
        return res.json({
            message: "Resource deleted successfully."
        });
    }
    catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return res.status(500).json({
            error: "Internal Server Error",
            message,
        });
    }
}
const updateResourceMetaDataSchema = zod_1.default.object({
    title: zod_1.default.string().min(1, "Title is required.").optional(),
    resourceId: zod_1.default.string().min(1, "Resource ID is required."),
    url: zod_1.default.string().optional(),
    type: zod_1.default.enum(["PDF", "Image", "ZIP", "Link"], "Invalid resource type.").optional(),
    bootcampId: zod_1.default.string().min(1, "Bootcamp ID is required."),
    sessionId: zod_1.default.string().optional(),
});
async function updateResourceMetaData(req, res) {
    const parseResult = updateResourceMetaDataSchema.safeParse({
        ...req.body,
        ...req.params,
    });
    if (!parseResult.success) {
        const errors = parseResult.error.issues.map(({ message }) => message);
        return res.status(400).json({
            error: "Validation Error",
            message: errors.join(" ")
        });
    }
    try {
        const { title, url, bootcampId, resourceId, type, sessionId } = parseResult.data;
        const filter = sessionId
            ? { _id: resourceId, bootcamp: bootcampId, session: sessionId }
            : { _id: resourceId, bootcamp: bootcampId };
        const resource = await Resource_model_1.default.findOne(filter);
        if (!resource) {
            return res.status(404).json({
                error: "Not Found",
                message: "Resource not found.",
            });
        }
        if (title)
            resource.title = title;
        if (url)
            resource.url = url;
        if (type)
            resource.type = type;
        if (sessionId !== undefined)
            resource.session = sessionId;
        await resource.save();
        return res.json({
            message: "Resource updated successfully.",
            resource
        });
    }
    catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        res.status(500).json({
            error: "Internal Server Error",
            message,
        });
    }
}
