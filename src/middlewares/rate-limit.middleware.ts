import rateLimit from "express-rate-limit";
import { Request, Response } from "express";

/**
 * 1. Auth Rate Limiter
 * Used on public routes: Login & Register
 * Keyed by: IP Address
 * Limit: 10 attempts per 15 minutes
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes window
  limit: 10, // Max 10 requests per window per IP
  standardHeaders: "draft-7", // Return standard `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  message: {
    success: false,
    message: "Too many login/registration attempts. Please try again after 15 minutes.",
  },
});

/**
 * 2. General API Rate Limiter
 * Used on protected routes: Projects, Tasks, Labels, Comments, etc.
 * Keyed by: User ID (if authenticated) OR IP (if guest/fallback)
 * Limit: 100 requests per 15 minutes
 */
export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes window
  limit: 100, // Max 100 requests per window
  standardHeaders: "draft-7",
  legacyHeaders: false,
  // Key generator: Identify user by their decoded JWT user id
  keyGenerator: (req: Request): string => {
    // req.user was populated by your auth.middleware.ts
    const user = (req as any).user;
    if (user && user.id) {
      return `user_${user.id}`;
    }
    // Fallback to IP for unauthenticated requests
    return req.ip || "unknown_ip";
  },
  message: {
    success: false,
    message: "Rate limit exceeded. Too many requests, please slow down.",
  },
});

/**
 * 3. Sensitive Actions Rate Limiter (Optional but Recommended)
 * Used on: Invitations, bulk actions, password changes
 * Keyed by: User ID
 * Limit: 10 requests per hour
 */
export const sensitiveRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour window
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator: (req: Request): string => {
    const user = (req as any).user;
    return user && user.id ? `sensitive_${user.id}` : req.ip || "unknown_ip";
  },
  message: {
    success: false,
    message: "You have reached the limit for this sensitive action. Please try again in an hour.",
  },
});