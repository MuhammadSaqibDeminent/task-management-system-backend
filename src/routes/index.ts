import { Router } from "express";
import userRoutes from "./user.route";
import projectRoutes from "./project.route";
import taskRoutes from "./task.route";
import labelRoutes from "./label.route";
import organizationRoutes from "./organization.route";
import roleRoutes from "./role.route";
import commentRoutes from "./comment.route";
import permissionRoutes from "./permission.route";  
import invitationRoutes from "./invitation.route";
import invitationAcceptRoutes from "./invitation-accept.route";

// import middlewares
import { apiRateLimiter } from "../middlewares/rate-limit.middleware";

const router = Router();

router.get("/", (req, res) => {
    res.send("Server is running");
});

router.use("/api/auth", userRoutes);

router.use("/api", apiRateLimiter, organizationRoutes);
router.use("/api", apiRateLimiter, projectRoutes);
router.use("/api", apiRateLimiter, taskRoutes);
router.use("/api", apiRateLimiter, labelRoutes);
router.use("/api", apiRateLimiter, roleRoutes);
router.use("/api", apiRateLimiter, permissionRoutes);
router.use("/api", apiRateLimiter, commentRoutes);
router.use("/api", apiRateLimiter, invitationRoutes);
router.use("/api", apiRateLimiter, invitationAcceptRoutes);

export default router;