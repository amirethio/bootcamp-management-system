"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
function buildConnectionHelp(error) {
    if (error instanceof Error) {
        const message = error?.message || "";
        if (message.includes("querySrv") ||
            message.includes("ESERVFAIL") ||
            message.includes("ENOTFOUND")) {
            return [
                "MongoDB Atlas SRV lookup failed.",
                "Your network or DNS resolver could not resolve the `mongodb+srv://` address.",
                "If this keeps happening, add a standard Atlas connection string as `MONGO_URI_DIRECT` in `server/.env` and keep `MONGO_URI` as a fallback.",
            ].join(" ");
        }
    }
    return null;
}
const connectDB = async () => {
    const uri = process.env.MONGO_URI_DIRECT || process.env.MONGO_URI;
    if (!uri) {
        throw new Error("Missing MongoDB connection string. Set `MONGO_URI` or `MONGO_URI_DIRECT` in `server/.env`.");
    }
    try {
        const conn = await mongoose_1.default.connect(uri);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    }
    catch (error) {
        console.error(`Error: ${error.message}`);
        const help = buildConnectionHelp(error);
        if (help) {
            console.error(help);
        }
        process.exit(1);
    }
};
exports.default = connectDB;
