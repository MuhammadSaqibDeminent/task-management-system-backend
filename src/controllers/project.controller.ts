import { Request, Response } from "express";
import { Project } from "../entities/Project";
import { User } from "../entities/User";
import { Organization } from "../entities/Organization";
import { AppDataSource } from "../config/data-source";
import { ILike } from "typeorm";
import { clamp } from "../utils/math-helper";


const getAllProjects = async (req: Request, res: Response) => {
    try {
        const organizationId = req.user?.organizationId;

        const page = clamp(Number(req.query.page || 1), 1, Number.MAX_SAFE_INTEGER);
        const limit = clamp(Number(req.query.limit || 10), 1, 100);
        const skip = (page - 1) * limit;
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

        const whereCondition: any = { organization: { id: organizationId } };

        if (search) {
            whereCondition.name = ILike(`%${search}%`);
        }

        const [projects, total] = await AppDataSource.getRepository(Project).findAndCount({
            where: whereCondition,
            relations: { projectOwner: true, tasks: true },
            skip,
            take: limit
        });

        return res.status(200).json({
            data: projects,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        return res.status(500).json({ message: "Error fetching projects", error });
    }
};

const getByIdProject = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const organizationId = req.user?.organizationId;

    if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid project ID" });
    }

    try {
        const project = await AppDataSource.getRepository(Project).findOne({
            where: { id, organization: { id: organizationId } },
            relations: { projectOwner: true, tasks: true }
        });

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        return res.status(200).json(project);
    } catch (error) {
        return res.status(500).json({ message: "Error fetching project", error });
    }
};

const createProject = async (req: Request, res: Response) => {
    const { name, description } = req.body;
    const userId = req.user?.userId;
    const organizationId = req.user?.organizationId;

    if (!name) {
        return res.status(400).json({ message: "Project name is required" });
    }

    try {
        const projectRepository = AppDataSource.getRepository(Project);
        const newProject = projectRepository.create({
            name,
            description: description || "",
            projectOwner: { id: userId } as User,
            organization: { id: organizationId } as Organization
        });

        await projectRepository.save(newProject);
        return res.status(201).json(newProject);
    } catch (error) {
        return res.status(500).json({ message: "Error creating project", error });
    }
};

const updateProject = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const organizationId = req.user?.organizationId;
    const { name, description } = req.body;

    if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid project ID" });
    }

    try {
        const projectRepository = AppDataSource.getRepository(Project);
        const project = await projectRepository.findOne({
            where: { id, organization: { id: organizationId } }
        });

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        if (name !== undefined) project.name = name;
        if (description !== undefined) project.description = description;

        await projectRepository.save(project);
        return res.status(200).json({ message: "Project updated successfully", project });
    } catch (error) {
        return res.status(500).json({ message: "Error updating project", error });
    }
};

const deleteProject = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const organizationId = req.user?.organizationId;

    if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid project ID" });
    }

    try {
        const projectRepository = AppDataSource.getRepository(Project);
        const project = await projectRepository.findOne({
            where: { id, organization: { id: organizationId } }
        });

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        await projectRepository.remove(project);
        return res.status(200).json({ message: "Project deleted successfully", project });
    } catch (error) {
        return res.status(500).json({ message: "Error deleting project", error });
    }
};

export { getAllProjects, getByIdProject, createProject, updateProject, deleteProject };