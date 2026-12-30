"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllPermissions = void 0;
const data_source_1 = require("../config/data-source");
const Permission_1 = require("../entities/Permission");
const typeorm_1 = require("typeorm");
const math_helper_1 = require("../utils/math-helper");
const getAllPermissions = async (req, res) => {
    try {
        const page = (0, math_helper_1.clamp)(Number(req.query.page || 1), 1, Number.MAX_SAFE_INTEGER);
        const limit = (0, math_helper_1.clamp)(Number(req.query.limit || 10), 1, 100);
        const skip = (page - 1) * limit;
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
        let whereCondition = {};
        if (search) {
            whereCondition.name = (0, typeorm_1.ILike)(`%${search}%`);
        }
        const [permissions, total] = await data_source_1.AppDataSource.getRepository(Permission_1.Permission).findAndCount({
            where: whereCondition,
            relations: { roles: true },
            skip,
            take: limit
        });
        return res.status(200).json({
            data: permissions,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    }
    catch (error) {
        return res.status(500).json({ message: "Error fetching permissions", error });
    }
};
exports.getAllPermissions = getAllPermissions;
