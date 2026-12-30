import { Router } from "express";
import { getAllPermissions } from "../controllers/permission.controller";
import { authenticateToken } from "../middlewares/auth.middleware";

const router = Router();

router.use(authenticateToken);

router.get("/permissions", getAllPermissions);

export default router;