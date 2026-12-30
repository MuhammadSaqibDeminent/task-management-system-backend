import { Request, Response } from "express";
import { AppDataSource } from "../config/data-source";
import { Comment } from "../entities/Comment";
import { Task } from "../entities/Task";
import { User } from "../entities/User";
import { Organization } from "../entities/Organization";
import { ILike } from "typeorm";
import { clamp } from "../utils/math-helper";




const getAllComments = async (req: Request, res: Response) => {
    try {
        const organizationId = req.user?.organizationId;
        const taskId = req.query.taskId;

        const page = clamp(Number(req.query.page || 1), 1, Number.MAX_SAFE_INTEGER);
        const limit = clamp(Number(req.query.limit || 10), 1, 100);
        const skip = (page - 1) * limit;
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

        const whereCondition: any = { organization: { id: organizationId } };

        if (taskId) {
            const tId = Number(taskId);
            if (!isNaN(tId)) {
                whereCondition.task = { id: tId };
            }
        }

        if (search) {
            whereCondition.commentMessage = ILike(`%${search}%`);
        }

        const [comments, total] = await AppDataSource.getRepository(Comment).findAndCount({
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
    } catch (error) {
        return res.status(500).json({ message: "Error fetching comments", error });
    }
};

const getByIdComment = async (req: Request, res: Response) => {
    const commentId = Number(req.params.id);
    const organizationId = req.user?.organizationId;

    if (isNaN(commentId)) {
        return res.status(400).json({ message: "Invalid comment ID" });
    }

    try {
        const comment = await AppDataSource.getRepository(Comment).findOne({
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
    } catch (error) {
        return res.status(500).json({ message: "Error fetching comment", error });
    }
};

const createComment = async (req: Request, res: Response) => {
    const { commentMessage, taskId, userId } = req.body;
    const organizationId = req.user?.organizationId;

    try {

        const task = await AppDataSource.getRepository(Task).findOne({
            where: { id: taskId, organization: { id: organizationId } }
        });

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        const user = await AppDataSource.getRepository(User).findOne({
            where: { id: userId, organization: { id: organizationId } }
        });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const comment = AppDataSource.getRepository(Comment).create({
            commentMessage,
            task,
            user,
            organization: { id: organizationId } as Organization
        });

        await AppDataSource.getRepository(Comment).save(comment);
        return res.status(201).json(comment);
    } catch (error) {
        return res.status(500).json({ message: "Error creating comment", error });
    }
};

const updateComment = async (req: Request, res: Response) => {
    const commentId = Number(req.params.id);
    const organizationId = req.user?.organizationId;
    const userId = req.user?.userId;
    const { commentMessage } = req.body;

    if (isNaN(commentId)) {
        return res.status(400).json({ message: "Invalid comment ID" });
    };

    try {
        const comment = await AppDataSource.getRepository(Comment).findOne({
            where: { id: commentId, organization: { id: organizationId }, user: { id: userId } },
        });

        if (!comment) {
            return res.status(404).json({ message: "Comment not found" });
        }

        comment.commentMessage = commentMessage;

        await AppDataSource.getRepository(Comment).save(comment);
        return res.status(200).json(comment);
    } catch (error) {
        return res.status(500).json({ message: "Error updating comment", error });
    }
};

const deleteComment = async (req: Request, res: Response) => {
    const commentId = Number(req.params.id);
    const organizationId = req.user?.organizationId;
    const userId = req.user?.userId;

    if (isNaN(commentId)) {
        return res.status(400).json({ message: "Invalid comment ID" });
    };

    try {
        const comment = await AppDataSource.getRepository(Comment).findOne({
            where: { id: commentId, organization: { id: organizationId }, user: { id: userId } },
        });

        if (!comment) {
            return res.status(404).json({ message: "Comment not found" });
        }

        await AppDataSource.getRepository(Comment).remove(comment);
        return res.status(200).json({ message: "Comment deleted successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Error deleting comment", error });
    }
};

export { getAllComments, getByIdComment, createComment, updateComment, deleteComment };