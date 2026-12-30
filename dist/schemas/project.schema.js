"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteProjectSchema = exports.updateProjectSchema = exports.createProjectSchema = exports.projectByIdSchema = exports.projectListSchema = void 0;
const zod_1 = require("zod");
const positiveInt = (fieldName) => zod_1.z
    .string()
    .trim()
    .refine((value) => /^\d+$/.test(value), {
    message: `${fieldName} must be a valid positive integer`,
})
    .transform((value) => Number(value))
    .refine((value) => Number.isInteger(value) && value > 0, {
    message: `${fieldName} must be greater than 0`,
});
exports.projectListSchema = zod_1.z.object({
    query: zod_1.z.object({
        page: zod_1.z
            .union([zod_1.z.string(), zod_1.z.number()])
            .optional()
            .transform((value) => (value === undefined ? 1 : Number(value)))
            .refine((value) => Number.isInteger(value) && value > 0, {
            message: "page must be a positive integer",
        }),
        limit: zod_1.z
            .union([zod_1.z.string(), zod_1.z.number()])
            .optional()
            .transform((value) => (value === undefined ? 10 : Number(value)))
            .refine((value) => Number.isInteger(value) && value > 0 && value <= 100, {
            message: "limit must be between 1 and 100",
        }),
        search: zod_1.z
            .union([zod_1.z.string(), zod_1.z.number()])
            .optional()
            .transform((value) => (value === undefined ? "" : String(value).trim())),
    }),
});
exports.projectByIdSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: positiveInt("id"),
    }),
});
exports.createProjectSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z
            .string()
            .trim()
            .min(2, "Project name must be at least 2 characters")
            .max(100, "Project name cannot exceed 100 characters"),
        description: zod_1.z
            .string()
            .trim()
            .max(500, "Description cannot exceed 500 characters")
            .optional()
            .or(zod_1.z.literal("")),
    }),
});
exports.updateProjectSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: positiveInt("id"),
    }),
    body: zod_1.z.object({
        name: zod_1.z
            .string()
            .trim()
            .min(2, "Project name must be at least 2 characters")
            .max(100, "Project name cannot exceed 100 characters")
            .optional(),
        description: zod_1.z
            .string()
            .trim()
            .max(500, "Description cannot exceed 500 characters")
            .optional()
            .or(zod_1.z.literal("")),
    }),
});
exports.deleteProjectSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: positiveInt("id"),
    }),
});
