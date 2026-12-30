"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteTask = exports.completeTask = exports.assignTask = exports.updateTask = exports.createTask = exports.getByIdTask = exports.getAllTasks = void 0;
// import data source
const data_source_1 = require("../config/data-source");
// import entities
const Task_1 = require("../entities/Task");
const Project_1 = require("../entities/Project");
const User_1 = require("../entities/User");
const Label_1 = require("../entities/Label");
// import typeorm
const typeorm_1 = require("typeorm");
const math_helper_1 = require("../utils/math-helper");
const getAllTasks = async (req, res) => {
    try {
        const organizationId = req.user?.organizationId;
        const { projectId } = req.query;
        const page = (0, math_helper_1.clamp)(Number(req.query.page || 1), 1, Number.MAX_SAFE_INTEGER);
        const limit = (0, math_helper_1.clamp)(Number(req.query.limit || 10), 1, 100);
        const skip = (page - 1) * limit;
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
        const status = req.query.status !== undefined ? Number(req.query.status) : undefined;
        const assigneeId = req.query.assigneeId ? Number(req.query.assigneeId) : undefined;
        const queryBuilder = data_source_1.AppDataSource.getRepository(Task_1.Task).createQueryBuilder("task")
            .leftJoinAndSelect("task.project", "project")
            .leftJoinAndSelect("task.assignee", "assignee")
            .leftJoinAndSelect("task.completedBy", "completedBy")
            .leftJoinAndSelect("task.labels", "labels")
            .leftJoinAndSelect("task.comments", "comments")
            .where("task.organizationId = :organizationId", { organizationId })
            .skip(skip)
            .take(limit);
        if (projectId) {
            const pId = Number(projectId);
            if (!isNaN(pId))
                queryBuilder.andWhere("task.projectId = :projectId", { projectId: pId });
        }
        if (status !== undefined && !isNaN(status)) {
            queryBuilder.andWhere("task.status = :status", { status });
        }
        if (assigneeId !== undefined && !isNaN(assigneeId)) {
            queryBuilder.andWhere("task.assigneeId = :assigneeId", { assigneeId });
        }
        if (search) {
            queryBuilder.andWhere(new typeorm_1.Brackets(qb => {
                qb.where("task.name ILIKE :search", { search: `%${search}%` })
                    .orWhere("task.description ILIKE :search", { search: `%${search}%` });
            }));
        }
        const [tasks, total] = await queryBuilder.getManyAndCount();
        return res.status(200).json({
            data: tasks,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    }
    catch (error) {
        return res.status(500).json({ message: "Error fetching tasks", error });
    }
};
exports.getAllTasks = getAllTasks;
const getByIdTask = async (req, res) => {
    const id = Number(req.params.id);
    const organizationId = req.user?.organizationId;
    if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid task ID" });
    }
    try {
        const task = await data_source_1.AppDataSource.getRepository(Task_1.Task).findOne({
            where: { id, organization: { id: organizationId } },
            relations: {
                project: true,
                assignee: true,
                completedBy: true,
                labels: true,
                comments: { user: true }
            }
        });
        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }
        return res.status(200).json(task);
    }
    catch (error) {
        return res.status(500).json({ message: "Error fetching task", error });
    }
};
exports.getByIdTask = getByIdTask;
const createTask = async (req, res) => {
    try {
        const { name, description, projectId, assigneeId, labelIds, status } = req.body;
        const organizationId = req.user?.organizationId;
        const userId = req.user?.userId;
        if (status === undefined || status === null || isNaN(Number(status))) {
            return res.status(400).json({ message: "Status is required and must be a valid number (0 = Pending, 1 = Active, 2 = Completed)" });
        }
        const taskStatus = Number(status);
        if (!name || typeof name !== "string" || !name.trim())
            return res.status(400).json({ message: "Task name is required and cannot be empty" });
        if (!description || typeof description !== "string" || !description.trim())
            return res.status(400).json({ message: "Task description is required and cannot be empty" });
        if (!projectId || isNaN(Number(projectId)))
            return res.status(400).json({ message: "Valid project ID is required" });
        if (!labelIds || !Array.isArray(labelIds) || labelIds.length === 0) {
            return res.status(400).json({ message: "At least one label ID is required" });
        }
        let assignee = null;
        let completedBy = null;
        if (taskStatus === Task_1.TaskStatus.PENDING) {
            if (assigneeId) {
                return res.status(400).json({ message: "Assignee cannot be provided when task status is Pending (0)" });
            }
        }
        else if (taskStatus === Task_1.TaskStatus.ACTIVE || taskStatus === Task_1.TaskStatus.COMPLETED) {
            if (assigneeId && !isNaN(Number(assigneeId))) {
                const foundAssignee = await data_source_1.AppDataSource.getRepository(User_1.User).findOne({
                    where: { id: Number(assigneeId), organization: { id: organizationId } }
                });
                if (!foundAssignee) {
                    return res.status(404).json({ message: "Assignee user not found in your organization" });
                }
                assignee = foundAssignee;
            }
            if (taskStatus === Task_1.TaskStatus.COMPLETED && userId) {
                completedBy = await data_source_1.AppDataSource.getRepository(User_1.User).findOne({
                    where: { id: userId, organization: { id: organizationId } }
                });
            }
        }
        else {
            return res.status(400).json({ message: "Invalid status. Allowed values are 0 (Pending), 1 (Active), 2 (Completed)" });
        }
        const project = await data_source_1.AppDataSource.getRepository(Project_1.Project).findOne({
            where: { id: Number(projectId), organization: { id: organizationId } }
        });
        if (!project) {
            return res.status(404).json({ message: "Project not found or does not belong to your organization" });
        }
        const labels = await data_source_1.AppDataSource.getRepository(Label_1.Label).find({
            where: { id: (0, typeorm_1.In)(labelIds.map(Number)) }
        });
        if (labels.length !== labelIds.length) {
            return res.status(404).json({ message: "One or more labels not found" });
        }
        const taskRepository = data_source_1.AppDataSource.getRepository(Task_1.Task);
        const newTask = taskRepository.create({
            name: name.trim(),
            description: description.trim(),
            project,
            assignee,
            completedBy,
            organization: { id: organizationId },
            labels,
            status: taskStatus
        });
        await taskRepository.save(newTask);
        return res.status(201).json(newTask);
    }
    catch (error) {
        return res.status(500).json({ message: "Error creating task", error });
    }
};
exports.createTask = createTask;
const updateTask = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const organizationId = req.user?.organizationId;
        const userId = req.user?.userId;
        const { name, description, projectId, assigneeId, labelIds, status } = req.body;
        if (isNaN(id))
            return res.status(400).json({ message: "Invalid task ID" });
        if (status === undefined || status === null || isNaN(Number(status))) {
            return res.status(400).json({ message: "Status is required and must be a valid number (0 = Pending, 1 = Active, 2 = Completed)" });
        }
        const taskStatus = Number(status);
        if (!name || typeof name !== "string" || !name.trim())
            return res.status(400).json({ message: "Task name is required and cannot be empty" });
        if (!description || typeof description !== "string" || !description.trim())
            return res.status(400).json({ message: "Task description is required and cannot be empty" });
        if (!projectId || isNaN(Number(projectId)))
            return res.status(400).json({ message: "Valid project ID is required" });
        if (!labelIds || !Array.isArray(labelIds) || labelIds.length === 0) {
            return res.status(400).json({ message: "At least one label ID is required" });
        }
        const taskRepository = data_source_1.AppDataSource.getRepository(Task_1.Task);
        const task = await taskRepository.findOne({
            where: { id, organization: { id: organizationId } },
            relations: { project: true, assignee: true, completedBy: true, labels: true }
        });
        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }
        let assignee = null;
        let completedBy = task.completedBy;
        if (taskStatus === Task_1.TaskStatus.PENDING) {
            assignee = null;
            completedBy = null;
        }
        else if (taskStatus === Task_1.TaskStatus.ACTIVE) {
            completedBy = null;
            if (assigneeId && !isNaN(Number(assigneeId))) {
                const foundAssignee = await data_source_1.AppDataSource.getRepository(User_1.User).findOne({
                    where: { id: Number(assigneeId), organization: { id: organizationId } }
                });
                if (!foundAssignee) {
                    return res.status(404).json({ message: "Assignee user not found in your organization" });
                }
                assignee = foundAssignee;
            }
            else {
                assignee = task.assignee;
            }
        }
        else if (taskStatus === Task_1.TaskStatus.COMPLETED) {
            if (assigneeId && !isNaN(Number(assigneeId))) {
                const foundAssignee = await data_source_1.AppDataSource.getRepository(User_1.User).findOne({
                    where: { id: Number(assigneeId), organization: { id: organizationId } }
                });
                if (!foundAssignee) {
                    return res.status(404).json({ message: "Assignee user not found in your organization" });
                }
                assignee = foundAssignee;
            }
            else {
                assignee = task.assignee;
            }
            if (!completedBy && userId) {
                completedBy = await data_source_1.AppDataSource.getRepository(User_1.User).findOne({
                    where: { id: userId, organization: { id: organizationId } }
                });
            }
        }
        else {
            return res.status(400).json({ message: "Invalid status. Allowed values are 0 (Pending), 1 (Active), 2 (Completed)" });
        }
        const project = await data_source_1.AppDataSource.getRepository(Project_1.Project).findOne({
            where: { id: Number(projectId), organization: { id: organizationId } }
        });
        if (!project) {
            return res.status(404).json({ message: "Project not found or does not belong to your organization" });
        }
        const labels = await data_source_1.AppDataSource.getRepository(Label_1.Label).find({
            where: { id: (0, typeorm_1.In)(labelIds.map(Number)) }
        });
        if (labels.length !== labelIds.length) {
            return res.status(404).json({ message: "One or more labels not found" });
        }
        task.name = name.trim();
        task.description = description.trim();
        task.project = project;
        task.assignee = assignee;
        task.completedBy = completedBy;
        task.labels = labels;
        task.status = taskStatus;
        await taskRepository.save(task);
        return res.status(200).json(task);
    }
    catch (error) {
        return res.status(500).json({ message: "Error updating task", error });
    }
};
exports.updateTask = updateTask;
const assignTask = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const organizationId = req.user?.organizationId;
        const { assigneeId } = req.body;
        if (isNaN(id))
            return res.status(400).json({ message: "Invalid task ID" });
        if (!assigneeId || isNaN(Number(assigneeId))) {
            return res.status(400).json({ message: "Valid assignee ID is required" });
        }
        const taskRepository = data_source_1.AppDataSource.getRepository(Task_1.Task);
        const task = await taskRepository.findOne({
            where: { id, organization: { id: organizationId } },
            relations: { assignee: true, completedBy: true }
        });
        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }
        const assignee = await data_source_1.AppDataSource.getRepository(User_1.User).findOne({
            where: { id: Number(assigneeId), organization: { id: organizationId } }
        });
        if (!assignee) {
            return res.status(404).json({ message: "Assignee user not found in your organization" });
        }
        task.assignee = assignee;
        if (task.status === Task_1.TaskStatus.PENDING) {
            task.status = Task_1.TaskStatus.ACTIVE;
        }
        task.completedBy = null;
        await taskRepository.save(task);
        return res.status(200).json({ message: "Task assigned successfully", task });
    }
    catch (error) {
        return res.status(500).json({ message: "Error assigning task", error });
    }
};
exports.assignTask = assignTask;
const completeTask = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const organizationId = req.user?.organizationId;
        const userId = req.user?.userId;
        if (isNaN(id))
            return res.status(400).json({ message: "Invalid task ID" });
        const taskRepository = data_source_1.AppDataSource.getRepository(Task_1.Task);
        const task = await taskRepository.findOne({
            where: { id, organization: { id: organizationId } },
            relations: { assignee: true, completedBy: true }
        });
        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }
        const currentUser = await data_source_1.AppDataSource.getRepository(User_1.User).findOne({
            where: { id: userId, organization: { id: organizationId } }
        });
        if (!currentUser) {
            return res.status(404).json({ message: "Authenticated user not found" });
        }
        task.status = Task_1.TaskStatus.COMPLETED;
        task.completedBy = currentUser;
        await taskRepository.save(task);
        return res.status(200).json({ message: "Task marked as completed successfully", task });
    }
    catch (error) {
        return res.status(500).json({ message: "Error completing task", error });
    }
};
exports.completeTask = completeTask;
const deleteTask = async (req, res) => {
    const id = Number(req.params.id);
    const organizationId = req.user?.organizationId;
    if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid task ID" });
    }
    try {
        const taskRepository = data_source_1.AppDataSource.getRepository(Task_1.Task);
        const task = await taskRepository.findOne({
            where: { id, organization: { id: organizationId } }
        });
        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }
        await taskRepository.remove(task);
        return res.status(200).json({ message: "Task deleted successfully" });
    }
    catch (error) {
        return res.status(500).json({ message: "Error deleting task", error });
    }
};
exports.deleteTask = deleteTask;
// ['BAC', 'FER', 'MNB']
// ABC
// EFR
// MNB
function gridChallenge(grid) {
    // Write your code here
    let sortedGrid = [];
    for (let str of grid) {
        let sort = str.split('').sort((a, b) => a.localeCompare(b)).join('');
        sortedGrid.push(sort);
    }
    for (let i = 0; i < sortedGrid.length; i++) {
        for (let j = 0; j < sortedGrid.length - 1; j++) {
            if (sortedGrid[j][i] > sortedGrid[j + 1][i]) {
                return "NO";
            }
        }
    }
    return "YES";
}
