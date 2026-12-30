import { Router } from "express";
import { getAllInvitations, createInvitation, cancelInvitation, getInvitationById, verifyInviteToken } from "../controllers/invitation.controller";
import { authenticateToken } from "../middlewares/auth.middleware";
import { checkPermission } from "../middlewares/permission.middleware";
import { acceptInvitation } from "../controllers/invitation-accept.controller";

const router = Router();

router.get("/invitations/verify/:token", verifyInviteToken);
router.post("/invitations/accept", acceptInvitation);

router.use(authenticateToken);

router.get("/invitations", checkPermission("member:invite"), getAllInvitations);
router.get("/invitations/:id", checkPermission("member:invite"), getInvitationById);
router.post("/invitations", checkPermission("member:invite"), createInvitation);
router.patch("/invitations/:id/cancel", checkPermission("member:invite"), cancelInvitation);

export default router;
