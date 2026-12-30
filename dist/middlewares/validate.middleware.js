"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const zod_1 = require("zod");
const validate = (schema) => async (req, res, next) => {
    try {
        const parsed = await schema.parseAsync({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        if (parsed.body) {
            req.body = parsed.body;
        }
        if (parsed.query) {
            req.query = parsed.query;
        }
        if (parsed.params) {
            req.params = parsed.params;
        }
        next();
    }
    catch (error) {
        if (error instanceof zod_1.ZodError) {
            const fieldErrors = error.flatten().fieldErrors;
            return res.status(422).json({
                message: "Validation failed",
                errors: fieldErrors,
            });
        }
        next(error);
    }
};
exports.validate = validate;
