import { Request, Response, NextFunction } from "express";
import { ZodObject, ZodError, ZodRawShape } from "zod";

export const validate =
    (schema: ZodObject<ZodRawShape>) =>
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const parsed = await schema.parseAsync({
                body: req.body,
                query: req.query,
                params: req.params,
            });

            if (parsed.body) {
                req.body = parsed.body as typeof req.body;
            }

            if (parsed.query) {
                req.query = parsed.query as typeof req.query;
            }

            if (parsed.params) {
                req.params = parsed.params as typeof req.params;
            }

            next();
        } catch (error) {
            if (error instanceof ZodError) {
                const fieldErrors = error.flatten().fieldErrors;

                return res.status(422).json({
                    message: "Validation failed",
                    errors: fieldErrors,
                });
            }

            next(error);
        }
    };
