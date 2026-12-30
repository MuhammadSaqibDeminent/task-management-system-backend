import { Router } from "express";
import { getAllRoles } from "../controllers/role.controller";
import { authenticateToken } from "../middlewares/auth.middleware";

const router = Router();

router.use(authenticateToken);

router.get("/roles", getAllRoles);

export default router;
