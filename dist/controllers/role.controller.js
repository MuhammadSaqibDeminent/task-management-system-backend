"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllRoles = void 0;
const data_source_1 = require("../config/data-source");
const Role_1 = require("../entities/Role");
const typeorm_1 = require("typeorm");
const math_helper_1 = require("../utils/math-helper");
const getAllRoles = async (req, res) => {
    try {
        const page = (0, math_helper_1.clamp)(Number(req.query.page || 1), 1, Number.MAX_SAFE_INTEGER);
        const limit = (0, math_helper_1.clamp)(Number(req.query.limit || 10), 1, 100);
        const skip = (page - 1) * limit;
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
        let whereCondition = {};
        if (search) {
            whereCondition.name = (0, typeorm_1.ILike)(`%${search}%`);
        }
        const [roles, total] = await data_source_1.AppDataSource.getRepository(Role_1.Role).findAndCount({
            where: whereCondition,
            relations: { permissions: true },
            skip,
            take: limit
        });
        return res.status(200).json({
            data: roles,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    }
    catch (error) {
        return res.status(500).json({ message: "Error fetching roles", error });
    }
};
exports.getAllRoles = getAllRoles;
