import { z } from "zod";

export const registerSchema = z.object({
    body: z.object({
        name: z
            .string()
            .trim()
            .min(2, "Name must be at least 2 characters")
            .max(50, "Name cannot exceed 50 characters"),

        email: z
            .string()
            .trim()
            .toLowerCase()
            .email("Please provide a valid email address"),

        password: z
            .string()
            .min(8, "Password must be at least 8 characters")
            .max(72, "Password cannot exceed 72 characters")
            .regex(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                "Password must contain at least one uppercase letter, one lowercase letter, and one number"
            ),

        organizationName: z
            .string()
            .trim()
            .min(2, "Organization name must be at least 2 characters")
            .max(100, "Organization name cannot exceed 100 characters"),
    }),
});

export const loginSchema = z.object({
    body: z.object({
        email: z
            .string()
            .trim()
            .toLowerCase()
            .email("Please provide a valid email address"),

        password: z
            .string()
            .trim()
            .regex(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                "Please provide a valid password"
            ),
    }),
});

export type RegisterInput = z.infer<typeof registerSchema>["body"];
export type LoginInput   = z.infer<typeof loginSchema>["body"];
