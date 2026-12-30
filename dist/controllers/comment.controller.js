"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteComment = exports.updateComment = exports.createComment = exports.getByIdComment = exports.getAllComments = void 0;
const data_source_1 = require("../config/data-source");
const Comment_1 = require("../entities/Comment");
const Task_1 = require("../entities/Task");
const User_1 = require("../entities/User");
const typeorm_1 = require("typeorm");
const math_helper_1 = require("../utils/math-helper");
const getAllComments = async (req, res) => {
    try {
        const organizationId = req.user?.organizationId;
        const taskId = req.query.taskId;
        const page = (0, math_helper_1.clamp)(Number(req.query.page || 1), 1, Number.MAX_SAFE_INTEGER);
        const limit = (0, math_helper_1.clamp)(Number(req.query.limit || 10), 1, 100);
        const skip = (page - 1) * limit;
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
        const whereCondition = { organization: { id: organizationId } };
        if (taskId) {
            const tId = Number(taskId);
            if (!isNaN(tId)) {
                whereCondition.task = { id: tId };
            }
        }
        if (search) {
            whereCondition.commentMessage = (0, typeorm_1.ILike)(`%${search}%`);
        }
        const [comments, total] = await data_source_1.AppDataSource.getRepository(Comment_1.Comment).findAndCount({
            where: whereCondition,
            relations: {
                task: true,
                user: true
            },
            skip,
            take: limit
        });
        return res.status(200).json({
            data: comments,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    }
    catch (error) {
        return res.status(500).json({ message: "Error fetching comments", error });
    }
};
exports.getAllComments = getAllComments;
const getByIdComment = async (req, res) => {
    const commentId = Number(req.params.id);
    const organizationId = req.user?.organizationId;
    if (isNaN(commentId)) {
        return res.status(400).json({ message: "Invalid comment ID" });
    }
    try {
        const comment = await data_source_1.AppDataSource.getRepository(Comment_1.Comment).findOne({
            where: { id: commentId, organization: { id: organizationId } },
            relations: {
                task: true,
                user: true
            }
        });
        if (!comment) {
            return res.status(404).json({ message: "Comment not found" });
        }
        return res.status(200).json(comment);
    }
    catch (error) {
        return res.status(500).json({ message: "Error fetching comment", error });
    }
};
exports.getByIdComment = getByIdComment;
const createComment = async (req, res) => {
    const { commentMessage, taskId, userId } = req.body;
    const organizationId = req.user?.organizationId;
    try {
        const task = await data_source_1.AppDataSource.getRepository(Task_1.Task).findOne({
            where: { id: taskId, organization: { id: organizationId } }
        });
        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }
        const user = await data_source_1.AppDataSource.getRepository(User_1.User).findOne({
            where: { id: userId, organization: { id: organizationId } }
        });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const comment = data_source_1.AppDataSource.getRepository(Comment_1.Comment).create({
            commentMessage,
            task,
            user,
            organization: { id: organizationId }
        });
        await data_source_1.AppDataSource.getRepository(Comment_1.Comment).save(comment);
        return res.status(201).json(comment);
    }
    catch (error) {
        return res.status(500).json({ message: "Error creating comment", error });
    }
};
exports.createComment = createComment;
const updateComment = async (req, res) => {
    const commentId = Number(req.params.id);
    const organizationId = req.user?.organizationId;
    const userId = req.user?.userId;
    const { commentMessage } = req.body;
    if (isNaN(commentId)) {
        return res.status(400).json({ message: "Invalid comment ID" });
    }
    ;
    try {
        const comment = await data_source_1.AppDataSource.getRepository(Comment_1.Comment).findOne({
            where: { id: commentId, organization: { id: organizationId }, user: { id: userId } },
        });
        if (!comment) {
            return res.status(404).json({ message: "Comment not found" });
        }
        comment.commentMessage = commentMessage;
        await data_source_1.AppDataSource.getRepository(Comment_1.Comment).save(comment);
        return res.status(200).json(comment);
    }
    catch (error) {
        return res.status(500).json({ message: "Error updating comment", error });
    }
};
exports.updateComment = updateComment;
const deleteComment = async (req, res) => {
    const commentId = Number(req.params.id);
    const organizationId = req.user?.organizationId;
    const userId = req.user?.userId;
    if (isNaN(commentId)) {
        return res.status(400).json({ message: "Invalid comment ID" });
    }
    ;
    try {
        const comment = await data_source_1.AppDataSource.getRepository(Comment_1.Comment).findOne({
            where: { id: commentId, organization: { id: organizationId }, user: { id: userId } },
        });
        if (!comment) {
            return res.status(404).json({ message: "Comment not found" });
        }
        await data_source_1.AppDataSource.getRepository(Comment_1.Comment).remove(comment);
        return res.status(200).json({ message: "Comment deleted successfully" });
    }
    catch (error) {
        return res.status(500).json({ message: "Error deleting comment", error });
    }
};
exports.deleteComment = deleteComment;
