import { Request, Response } from "express";
import { Organization } from "../entities/Organization";
import { User } from "../entities/User";
import { AppDataSource } from "../config/data-source";
import { ILike, Brackets } from "typeorm";
import { clamp } from "../utils/math-helper";


const getAllOrganizations = async (req: Request, res: Response) => {
    try {
        const page = clamp(Number(req.query.page || 1), 1, Number.MAX_SAFE_INTEGER);
        const limit = clamp(Number(req.query.limit || 10), 1, 100);
        const skip = (page - 1) * limit;
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

        let whereCondition: any = {};

        if (search) {
            whereCondition.name = ILike(`%${search}%`);
        }

        const [organizations, total] = await AppDataSource.getRepository(Organization).findAndCount({
            where: whereCondition,
            skip,
            take: limit
        });

        return res.status(200).json({
            data: organizations,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        return res.status(500).json({ message: "Error fetching organizations", error });
    }
};

const getByIdOrganization = async (req: Request, res: Response) => {
    const organizationId = req.user?.organizationId;

    try {
        const organization = await AppDataSource.getRepository(Organization).findOne({
            where: { id: organizationId },
        });

        if (!organization) {
            return res.status(404).json({ message: "Organization not found" });
        }

        return res.status(200).json(organization);
    } catch (error) {
        return res.status(500).json({ message: "Error fetching organization", error });
    }
};   

const getOrganizationMembers = async (req: Request, res: Response) => {
    const organizationId = req.user?.organizationId;

    if (!organizationId) {
        return res.status(400).json({ message: "Organization ID missing from token" });
    }

    try {
        const page = clamp(Number(req.query.page || 1), 1, Number.MAX_SAFE_INTEGER);
        const limit = clamp(Number(req.query.limit || 10), 1, 100);
        const skip = (page - 1) * limit;
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
        const roleId = req.query.roleId ? Number(req.query.roleId) : undefined;

        const queryBuilder = AppDataSource.getRepository(User).createQueryBuilder("user")
            .leftJoinAndSelect("user.role", "role")
            .where("user.organizationId = :organizationId", { organizationId })
            .select([
                "user.id",
                "user.name",
                "user.email",
                "user.createdAt",
                "user.updatedAt",
                "role.id",
                "role.name"
            ])
            .skip(skip)
            .take(limit);

        if (roleId !== undefined && !isNaN(roleId)) {
            queryBuilder.andWhere("user.roleId = :roleId", { roleId });
        }

        if (search) {
            queryBuilder.andWhere(new Brackets(qb => {
                qb.where("user.name ILIKE :search", { search: `%${search}%` })
                  .orWhere("user.email ILIKE :search", { search: `%${search}%` });
            }));
        }

        const [members, total] = await queryBuilder.getManyAndCount();

        return res.status(200).json({
            data: members,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        return res.status(500).json({ message: "Error fetching organization members", error });
    }
};

const updateOrganization = async (req: Request, res: Response) => {
    const organizationId = req.user?.organizationId;

    try {
        const organization = await AppDataSource.getRepository(Organization).findOne({
            where: { id: organizationId },
        });

        if (!organization) {
            return res.status(404).json({ message: "Organization not found" });
        }

        organization.name = req.body.name;

        await AppDataSource.getRepository(Organization).save(organization);
        return res.status(200).json(organization);
    } catch (error) {
        return res.status(500).json({ message: "Error fetching organization", error });
    }
};

const deleteOrganization = async (req: Request, res: Response) => {
    const organizationId = req.user?.organizationId;

    try {
        const organization = await AppDataSource.getRepository(Organization).findOne({
            where: { id: organizationId },
        });

        if (!organization) {
            return res.status(404).json({ message: "Organization not found" });
        }

        await AppDataSource.getRepository(Organization).remove(organization);
        return res.status(200).json({ message: "Organization deleted successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Error deleting organization", error });
    }
};

export { getAllOrganizations, getByIdOrganization, getOrganizationMembers, updateOrganization, deleteOrganization };