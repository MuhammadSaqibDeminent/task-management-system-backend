import { Router } from "express";
import { getAllComments, getByIdComment, createComment, updateComment, deleteComment } from "../controllers/comment.controller";
import { authenticateToken } from "../middlewares/auth.middleware";
import { checkPermission } from "../middlewares/permission.middleware";

const router = Router();

router.use(authenticateToken);

router.get("/comments", checkPermission("comment:read"), getAllComments);
router.get("/comments/:id", checkPermission("comment:read"), getByIdComment);
router.post("/comments", checkPermission("comment:create"), createComment);
router.put("/comments/:id", checkPermission("comment:update"), updateComment);
router.delete("/comments/:id", checkPermission("comment:delete"), deleteComment);

export default router;