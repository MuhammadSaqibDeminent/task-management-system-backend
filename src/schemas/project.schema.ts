import { z } from "zod";

const positiveInt = (fieldName: string) =>
    z
        .string()
        .trim()
        .refine((value) => /^\d+$/.test(value), {
            message: `${fieldName} must be a valid positive integer`,
        })
        .transform((value) => Number(value))
        .refine((value) => Number.isInteger(value) && value > 0, {
            message: `${fieldName} must be greater than 0`,
        });

export const projectListSchema = z.object({
    query: z.object({
        page: z
            .union([z.string(), z.number()])
            .optional()
            .transform((value) => (value === undefined ? 1 : Number(value)))
            .refine((value) => Number.isInteger(value) && value > 0, {
                message: "page must be a positive integer",
            }),

        limit: z
            .union([z.string(), z.number()])
            .optional()
            .transform((value) => (value === undefined ? 10 : Number(value)))
            .refine((value) => Number.isInteger(value) && value > 0 && value <= 100, {
                message: "limit must be between 1 and 100",
            }),

        search: z
            .union([z.string(), z.number()])
            .optional()
            .transform((value) => (value === undefined ? "" : String(value).trim())),
    }),
});

export const projectByIdSchema = z.object({
    params: z.object({
        id: positiveInt("id"),
    }),
});

export const createProjectSchema = z.object({
    body: z.object({
        name: z
            .string()
            .trim()
            .min(2, "Project name must be at least 2 characters")
            .max(100, "Project name cannot exceed 100 characters"),

        description: z
            .string()
            .trim()
            .max(500, "Description cannot exceed 500 characters")
            .optional()
            .or(z.literal("")),
    }),
});

export const updateProjectSchema = z.object({
    params: z.object({
        id: positiveInt("id"),
    }),

    body: z.object({
        name: z
            .string()
            .trim()
            .min(2, "Project name must be at least 2 characters")
            .max(100, "Project name cannot exceed 100 characters")
            .optional(),

        description: z
            .string()
            .trim()
            .max(500, "Description cannot exceed 500 characters")
            .optional()
            .or(z.literal("")),
    }),
});

export const deleteProjectSchema = z.object({
    params: z.object({
        id: positiveInt("id"),
    }),
});

export type ProjectListQuery = z.infer<typeof projectListSchema>["query"];
export type ProjectByIdParams = z.infer<typeof projectByIdSchema>["params"];
export type CreateProjectInput = z.infer<typeof createProjectSchema>["body"];
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>["body"];
export type DeleteProjectParams = z.infer<typeof deleteProjectSchema>["params"];
