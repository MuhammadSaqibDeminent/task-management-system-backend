import { Request, Response } from "express";
import { AppDataSource } from "../config/data-source";
import { Permission } from "../entities/Permission";    
import { ILike } from "typeorm";
import { clamp } from "../utils/math-helper";


const getAllPermissions = async (req: Request, res: Response) => {
    try {
        const page = clamp(Number(req.query.page || 1), 1, Number.MAX_SAFE_INTEGER);
        const limit = clamp(Number(req.query.limit || 10), 1, 100);
        const skip = (page - 1) * limit;
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

        let whereCondition: any = {};

        if (search) {
            whereCondition.name = ILike(`%${search}%`);
        }

        const [permissions, total] = await AppDataSource.getRepository(Permission).findAndCount({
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
    } catch (error) {
        return res.status(500).json({ message: "Error fetching permissions", error });
    }
};

export { getAllPermissions };