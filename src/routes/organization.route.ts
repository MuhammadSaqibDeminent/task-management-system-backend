import { Router } from "express";
import { getAllOrganizations, getByIdOrganization, getOrganizationMembers, updateOrganization, deleteOrganization } from "../controllers/organization.controller";
import { authenticateToken } from "../middlewares/auth.middleware";
import { checkPermission } from "../middlewares/permission.middleware";

const router = Router();

router.use(authenticateToken);

router.get("/organizations", checkPermission("organization:read"), getAllOrganizations);
router.get("/organizations/me", checkPermission("organization:read"), getByIdOrganization);
router.get("/organizations/members", checkPermission("member:read"), getOrganizationMembers);
router.put("/organizations/me", checkPermission("organization:update"), updateOrganization);
router.delete("/organizations/me", checkPermission("organization:delete"), deleteOrganization);

export default router;