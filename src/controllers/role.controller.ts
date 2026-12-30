import { Request, Response } from "express";
import { AppDataSource } from "../config/data-source";
import { Role } from "../entities/Role";
import { ILike } from "typeorm";
import { clamp } from "../utils/math-helper";


const getAllRoles = async (req: Request, res: Response) => {
    try {
        const page = clamp(Number(req.query.page || 1), 1, Number.MAX_SAFE_INTEGER);
        const limit = clamp(Number(req.query.limit || 10), 1, 100);
        const skip = (page - 1) * limit;
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

        let whereCondition: any = {};

        if (search) {
            whereCondition.name = ILike(`%${search}%`);
        }

        const [roles, total] = await AppDataSource.getRepository(Role).findAndCount({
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
    } catch (error) {
        return res.status(500).json({ message: "Error fetching roles", error });
    }
};

export { getAllRoles };