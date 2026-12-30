"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteProject = exports.updateProject = exports.createProject = exports.getByIdProject = exports.getAllProjects = void 0;
const Project_1 = require("../entities/Project");
const data_source_1 = require("../config/data-source");
const typeorm_1 = require("typeorm");
const math_helper_1 = require("../utils/math-helper");
const getAllProjects = async (req, res) => {
    try {
        const organizationId = req.user?.organizationId;
        const page = (0, math_helper_1.clamp)(Number(req.query.page || 1), 1, Number.MAX_SAFE_INTEGER);
        const limit = (0, math_helper_1.clamp)(Number(req.query.limit || 10), 1, 100);
        const skip = (page - 1) * limit;
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
        const whereCondition = { organization: { id: organizationId } };
        if (search) {
            whereCondition.name = (0, typeorm_1.ILike)(`%${search}%`);
        }
        const [projects, total] = await data_source_1.AppDataSource.getRepository(Project_1.Project).findAndCount({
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
    }
    catch (error) {
        return res.status(500).json({ message: "Error fetching projects", error });
    }
};
exports.getAllProjects = getAllProjects;
const getByIdProject = async (req, res) => {
    const id = Number(req.params.id);
    const organizationId = req.user?.organizationId;
    if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid project ID" });
    }
    try {
        const project = await data_source_1.AppDataSource.getRepository(Project_1.Project).findOne({
            where: { id, organization: { id: organizationId } },
            relations: { projectOwner: true, tasks: true }
        });
        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }
        return res.status(200).json(project);
    }
    catch (error) {
        return res.status(500).json({ message: "Error fetching project", error });
    }
};
exports.getByIdProject = getByIdProject;
const createProject = async (req, res) => {
    const { name, description } = req.body;
    const userId = req.user?.userId;
    const organizationId = req.user?.organizationId;
    if (!name) {
        return res.status(400).json({ message: "Project name is required" });
    }
    try {
        const projectRepository = data_source_1.AppDataSource.getRepository(Project_1.Project);
        const newProject = projectRepository.create({
            name,
            description: description || "",
            projectOwner: { id: userId },
            organization: { id: organizationId }
        });
        await projectRepository.save(newProject);
        return res.status(201).json(newProject);
    }
    catch (error) {
        return res.status(500).json({ message: "Error creating project", error });
    }
};
exports.createProject = createProject;
const updateProject = async (req, res) => {
    const id = Number(req.params.id);
    const organizationId = req.user?.organizationId;
    const { name, description } = req.body;
    if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid project ID" });
    }
    try {
        const projectRepository = data_source_1.AppDataSource.getRepository(Project_1.Project);
        const project = await projectRepository.findOne({
            where: { id, organization: { id: organizationId } }
        });
        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }
        if (name !== undefined)
            project.name = name;
        if (description !== undefined)
            project.description = description;
        await projectRepository.save(project);
        return res.status(200).json({ message: "Project updated successfully", project });
    }
    catch (error) {
        return res.status(500).json({ message: "Error updating project", error });
    }
};
exports.updateProject = updateProject;
const deleteProject = async (req, res) => {
    const id = Number(req.params.id);
    const organizationId = req.user?.organizationId;
    if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid project ID" });
    }
    try {
        const projectRepository = data_source_1.AppDataSource.getRepository(Project_1.Project);
        const project = await projectRepository.findOne({
            where: { id, organization: { id: organizationId } }
        });
        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }
        await projectRepository.remove(project);
        return res.status(200).json({ message: "Project deleted successfully", project });
    }
    catch (error) {
        return res.status(500).json({ message: "Error deleting project", error });
    }
};
exports.deleteProject = deleteProject;
