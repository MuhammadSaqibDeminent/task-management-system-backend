"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteOrganization = exports.updateOrganization = exports.getOrganizationMembers = exports.getByIdOrganization = exports.getAllOrganizations = void 0;
const Organization_1 = require("../entities/Organization");
const User_1 = require("../entities/User");
const data_source_1 = require("../config/data-source");
const typeorm_1 = require("typeorm");
const math_helper_1 = require("../utils/math-helper");
const getAllOrganizations = async (req, res) => {
    try {
        const page = (0, math_helper_1.clamp)(Number(req.query.page || 1), 1, Number.MAX_SAFE_INTEGER);
        const limit = (0, math_helper_1.clamp)(Number(req.query.limit || 10), 1, 100);
        const skip = (page - 1) * limit;
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
        let whereCondition = {};
        if (search) {
            whereCondition.name = (0, typeorm_1.ILike)(`%${search}%`);
        }
        const [organizations, total] = await data_source_1.AppDataSource.getRepository(Organization_1.Organization).findAndCount({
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
    }
    catch (error) {
        return res.status(500).json({ message: "Error fetching organizations", error });
    }
};
exports.getAllOrganizations = getAllOrganizations;
const getByIdOrganization = async (req, res) => {
    const organizationId = req.user?.organizationId;
    try {
        const organization = await data_source_1.AppDataSource.getRepository(Organization_1.Organization).findOne({
            where: { id: organizationId },
        });
        if (!organization) {
            return res.status(404).json({ message: "Organization not found" });
        }
        return res.status(200).json(organization);
    }
    catch (error) {
        return res.status(500).json({ message: "Error fetching organization", error });
    }
};
exports.getByIdOrganization = getByIdOrganization;
const getOrganizationMembers = async (req, res) => {
    const organizationId = req.user?.organizationId;
    if (!organizationId) {
        return res.status(400).json({ message: "Organization ID missing from token" });
    }
    try {
        const page = (0, math_helper_1.clamp)(Number(req.query.page || 1), 1, Number.MAX_SAFE_INTEGER);
        const limit = (0, math_helper_1.clamp)(Number(req.query.limit || 10), 1, 100);
        const skip = (page - 1) * limit;
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
        const roleId = req.query.roleId ? Number(req.query.roleId) : undefined;
        const queryBuilder = data_source_1.AppDataSource.getRepository(User_1.User).createQueryBuilder("user")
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
            queryBuilder.andWhere(new typeorm_1.Brackets(qb => {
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
    }
    catch (error) {
        return res.status(500).json({ message: "Error fetching organization members", error });
    }
};
exports.getOrganizationMembers = getOrganizationMembers;
const updateOrganization = async (req, res) => {
    const organizationId = req.user?.organizationId;
    try {
        const organization = await data_source_1.AppDataSource.getRepository(Organization_1.Organization).findOne({
            where: { id: organizationId },
        });
        if (!organization) {
            return res.status(404).json({ message: "Organization not found" });
        }
        organization.name = req.body.name;
        await data_source_1.AppDataSource.getRepository(Organization_1.Organization).save(organization);
        return res.status(200).json(organization);
    }
    catch (error) {
        return res.status(500).json({ message: "Error fetching organization", error });
    }
};
exports.updateOrganization = updateOrganization;
const deleteOrganization = async (req, res) => {
    const organizationId = req.user?.organizationId;
    try {
        const organization = await data_source_1.AppDataSource.getRepository(Organization_1.Organization).findOne({
            where: { id: organizationId },
        });
        if (!organization) {
            return res.status(404).json({ message: "Organization not found" });
        }
        await data_source_1.AppDataSource.getRepository(Organization_1.Organization).remove(organization);
        return res.status(200).json({ message: "Organization deleted successfully" });
    }
    catch (error) {
        return res.status(500).json({ message: "Error deleting organization", error });
    }
};
exports.deleteOrganization = deleteOrganization;
