"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateDivisionSchema = exports.createDivisionSchema = void 0;
const zod_1 = require("zod");
exports.createDivisionSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, "name is required").trim(),
    description: zod_1.z.string().trim().optional(),
    isActive: zod_1.z.boolean().optional().default(true),
});
exports.updateDivisionSchema = zod_1.z
    .object({
    name: zod_1.z.string().min(2).trim().optional(),
    description: zod_1.z.string().trim().optional(),
    isActive: zod_1.z.boolean().optional(),
})
    .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
});
