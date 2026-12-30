import { Router } from "express";
import { getAllLabels, getByIdLabel, createLabel, updateLabel, deleteLabel } from "../controllers/label.controller";
import { authenticateToken } from "../middlewares/auth.middleware";
import { checkPermission } from "../middlewares/permission.middleware";

const router = Router();

router.use(authenticateToken);

router.get("/labels", checkPermission("label:read"), getAllLabels);
router.get("/labels/:id", checkPermission("label:read"), getByIdLabel);
router.post("/labels", checkPermission("label:create"), createLabel);
router.put("/labels/:id", checkPermission("label:update"), updateLabel);
router.delete("/labels/:id", checkPermission("label:delete"), deleteLabel);

export default router;