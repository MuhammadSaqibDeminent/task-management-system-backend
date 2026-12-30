import { Request, Response } from "express";
import { AppDataSource } from "../config/data-source";
import { Label } from "../entities/Label";
import { Organization } from "../entities/Organization";

// import helper
import { clamp } from "../utils/math-helper";

const getAllLabels = async (req: Request, res: Response) => {
    const organizationId = req.user?.organizationId;
    if(!organizationId){
        return res.status(400).json({ message: "Organization ID missing from token" });
    }

    const page = clamp(Number(req.query.page || 1), 1, Number.MAX_SAFE_INTEGER);
    const limit = clamp(Number(req.query.limit || 10), 1, 100);
    const search = typeof req.query.search === "string" ? req.query.search.trim().toLowerCase() : "";

    try {
        const labelRepository = AppDataSource.getRepository(Label);
        const queryBuilder = labelRepository.createQueryBuilder("label")
          .leftJoinAndSelect("label.createdBy", "createdBy")
          .where("label.organizationId = :organizationId", { organizationId })
          .orderBy("label.createdAt", "DESC")
          .skip((page - 1) * limit)
          .take(limit);

        if(search) {
            queryBuilder.andWhere(
                "LOWER(label.name) LIKE :search",
                { search: `%${search}%` }
            );
        }
        
        const [items, total] = await queryBuilder.getManyAndCount();

        return res.status(200).json({
            data: items.map((label) => ({
                id: label.id,
                name: label.name,
                organization: label.organization,
                createdBy: label.createdBy,
                createdAt: label.createdAt,
                updatedAt: label.updatedAt,
            })),
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        return res.status(500).json({ message: "Error fetching labels", error });
    }  
};

const getByIdLabel = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const organizationId = req.user?.organizationId;

    if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid label ID" });
    }

    try {
        const label = await AppDataSource.getRepository(Label).findOne({
            where: { id, organization: { id: organizationId } }
        });

        if (!label) {
            return res.status(404).json({ message: "Label not found" });
        }

        return res.status(200).json(label);
    } catch (error) {
        return res.status(500).json({ message: "Error fetching label", error });
    }
};

const createLabel = async (req: Request, res: Response) => {
    const { name } = req.body;
    const organizationId = req.user?.organizationId;

    if (!name) {
        return res.status(400).json({ message: "Label name is required" });
    }

    try {
        const labelRepository = AppDataSource.getRepository(Label);
        const newLabel = labelRepository.create({
            name,
            organization: { id: organizationId } as Organization
        });

        await labelRepository.save(newLabel);
        return res.status(201).json({ message: "Label created successfully", newLabel });
    } catch (error) {
        return res.status(500).json({ message: "Error creating label", error });
    }
};

const updateLabel = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const organizationId = req.user?.organizationId;
    const { name } = req.body;

    if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid label ID" });
    }

    try {
        const labelRepository = AppDataSource.getRepository(Label);
        const label = await labelRepository.findOne({
            where: { id, organization: { id: organizationId } }
        });

        if (!label) {
            return res.status(404).json({ message: "Label not found" });
        }

        if (name !== undefined) label.name = name;

        await labelRepository.save(label);
        return res.status(200).json({ message: "Label updated successfully", label });
    } catch (error) {
        return res.status(500).json({ message: "Error updating label", error });
    }
};

const deleteLabel = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const organizationId = req.user?.organizationId;

    if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid label ID" });
    }

    try {
        const labelRepository = AppDataSource.getRepository(Label);
        const label = await labelRepository.findOne({
            where: { id, organization: { id: organizationId } }
        });

        if (!label) {
            return res.status(404).json({ message: "Label not found" });
        }

        await labelRepository.remove(label);
        return res.status(200).json({ message: "Label deleted successfully", label });
    } catch (error) {
        return res.status(500).json({ message: "Error deleting label", error });
    }
};

export { getAllLabels, getByIdLabel, createLabel, updateLabel, deleteLabel };