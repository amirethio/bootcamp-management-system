"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
let storage;
let useCloudinary = false;
const uploadDir = path_1.default.join(process.cwd(), 'uploads');
if (!fs_1.default.existsSync(uploadDir)) {
    fs_1.default.mkdirSync(uploadDir, { recursive: true });
}
if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY) {
    try {
        const { CloudinaryStorage } = require('multer-storage-cloudinary');
        const cloudinary = require('cloudinary').v2;
        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET,
        });
        storage = new CloudinaryStorage({
            cloudinary,
            params: {
                folder: 'bootcamp-resources',
                resource_type: 'auto',
            },
        });
        useCloudinary = true;
        console.log('Uploads: Cloudinary configured successfully');
    }
    catch (e) {
        console.error('Cloudinary setup failed, falling back to local disk storage', e);
        useCloudinary = false;
    }
}
if (!useCloudinary) {
    storage = multer_1.default.diskStorage({
        destination: function (req, file, cb) {
            cb(null, uploadDir);
        },
        filename: function (req, file, cb) {
            const ext = path_1.default.extname(file.originalname);
            const basename = path_1.default.basename(file.originalname, ext).replace(/\s+/g, '-');
            cb(null, `${basename}-${Date.now()}${ext}`);
        },
    });
    console.log('Uploads: Using local disk storage');
}
const fileFilter = (req, file, cb) => {
    const allowedExts = ['.pdf', '.jpg', '.jpeg', '.png', '.zip'];
    const ext = path_1.default.extname(file.originalname).toLowerCase();
    if (allowedExts.includes(ext)) {
        cb(null, true);
    }
    else {
        cb(new Error(`Invalid file type. Allowed: ${allowedExts.join(', ')}`));
    }
};
const upload = (0, multer_1.default)({
    storage: storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 },
});
exports.default = upload;
