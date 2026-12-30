import { Router } from "express";
import { getAllTasks, getByIdTask, createTask, updateTask, assignTask, completeTask, deleteTask } from "../controllers/task.controller";
import { authenticateToken } from "../middlewares/auth.middleware";
import { checkPermission } from "../middlewares/permission.middleware";

const router = Router();

router.use(authenticateToken);

router.get("/tasks", checkPermission("task:read"), getAllTasks);
router.get("/tasks/:id", checkPermission("task:read"), getByIdTask);
router.post("/tasks", checkPermission("task:create"), createTask);
router.put("/tasks/:id", checkPermission("task:update"), updateTask);
router.patch("/tasks/:id/assign", checkPermission("task:assign"), assignTask);
router.patch("/tasks/:id/complete", checkPermission("task:complete"), completeTask);
router.delete("/tasks/:id", checkPermission("task:delete"), deleteTask);

export default router;
