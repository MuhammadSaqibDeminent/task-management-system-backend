import { Router } from "express";
import { acceptInvitation } from "../controllers/invitation-accept.controller";

const router = Router();

router.post("/invitations/accept", acceptInvitation);

export default router;
