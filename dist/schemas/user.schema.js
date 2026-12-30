"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
exports.registerSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z
            .string()
            .trim()
            .min(2, "Name must be at least 2 characters")
            .max(50, "Name cannot exceed 50 characters"),
        email: zod_1.z
            .string()
            .trim()
            .toLowerCase()
            .email("Please provide a valid email address"),
        password: zod_1.z
            .string()
            .min(8, "Password must be at least 8 characters")
            .max(72, "Password cannot exceed 72 characters")
            .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain at least one uppercase letter, one lowercase letter, and one number"),
        organizationName: zod_1.z
            .string()
            .trim()
            .min(2, "Organization name must be at least 2 characters")
            .max(100, "Organization name cannot exceed 100 characters"),
    }),
});
exports.loginSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z
            .string()
            .trim()
            .toLowerCase()
            .email("Please provide a valid email address"),
        password: zod_1.z
            .string()
            .trim()
            .min(8, "Password must be at least 8 characters")
            .max(72, "Password cannot exceed 72 characters")
            .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain at least one uppercase letter, one lowercase letter, and one number"),
    }),
});
