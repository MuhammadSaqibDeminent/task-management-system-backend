import { Router } from "express";
import { getAllProjects, getByIdProject, createProject, updateProject, deleteProject } from "../controllers/project.controller";
import { authenticateToken } from "../middlewares/auth.middleware";
import { checkPermission } from "../middlewares/permission.middleware";
import { validate } from "../middlewares/validate.middleware";
import { projectListSchema, projectByIdSchema, createProjectSchema, updateProjectSchema, deleteProjectSchema } from "../schemas/project.schema";

const router = Router();

router.use(authenticateToken);

router.get("/projects", validate(projectListSchema), checkPermission("project:read"), getAllProjects);
router.get("/projects/:id", validate(projectByIdSchema), checkPermission("project:read"), getByIdProject);
router.post("/projects", validate(createProjectSchema), checkPermission("project:create"), createProject);
router.put("/projects/:id", validate(updateProjectSchema), checkPermission("project:update"), updateProject);
router.delete("/projects/:id", validate(deleteProjectSchema), checkPermission("project:delete"), deleteProject);

export default router;
