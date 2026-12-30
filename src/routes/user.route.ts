import { Router } from "express";
import { registerUser, loginUser, getProfile } from "../controllers/user.controller";
import { registerSchema, loginSchema } from "../schemas/user.schema";

// import middlewares
import { authenticateToken } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { authRateLimiter } from "../middlewares/rate-limit.middleware";

const router = Router();

router.post("/register", authRateLimiter, validate(registerSchema), registerUser);
router.post("/login", authRateLimiter, validate(loginSchema), loginUser);
router.get("/me", authenticateToken, getProfile);

export default router;