import { describe, it, expect, vi, beforeEach } from "vitest";
import { Request, Response, NextFunction } from "express";
import { authenticateToken } from "../../../src/middlewares/auth.middleware";
import * as jwtHelper from "../../../src/utils/jwt.helper";

// Mock the jwt.helper module so we can control verifyToken behavior directly
vi.mock("../../../src/utils/jwt.helper", () => ({
    verifyToken: vi.fn(),
}));

describe("auth.middleware - authenticateToken", () => {
    let mockReq: Partial<Request>;
    let mockRes: Partial<Response>;
    let mockNext: NextFunction;

    beforeEach(() => {
        // 1. Arrange a fresh mock request object
        mockReq = {
            headers: {},
        };

        // 2. Arrange a fresh mock response object
        // Note: mockReturnThis() enables method chaining: res.status(401).json(...)
        mockRes = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis(),
        };

        // 3. Arrange a fresh mock next function
        mockNext = vi.fn();

        // 4. Reset all mock calls
        vi.clearAllMocks();
    });

    it("should return 401 if Authorization header is missing", () => {
        // Act: Call middleware with no headers
        authenticateToken(mockReq as Request, mockRes as Response, mockNext);

        // Assert:
        expect(mockRes.status).toHaveBeenCalledWith(401);
        expect(mockRes.json).toHaveBeenCalledWith({
            message: "Access token is required",
        });
        expect(mockNext).not.toHaveBeenCalled();
    });

    it("should return 401 if Authorization header does not start with 'Bearer '", () => {
        // Arrange
        mockReq.headers = { authorization: "Basic token123" };

        // Act
        authenticateToken(mockReq as Request, mockRes as Response, mockNext);

        // Assert
        expect(mockRes.status).toHaveBeenCalledWith(401);
        expect(mockRes.json).toHaveBeenCalledWith({
            message: "Access token is required",
        });
        expect(mockNext).not.toHaveBeenCalled();
    });

    it("should return 403 if verifyToken throws an error (invalid/expired token)", () => {
        // Arrange
        mockReq.headers = { authorization: "Bearer invalid_or_expired_token" };
        vi.mocked(jwtHelper.verifyToken).mockImplementation(() => {
            throw new Error("Token expired");
        });

        // Act
        authenticateToken(mockReq as Request, mockRes as Response, mockNext);

        // Assert
        expect(mockRes.status).toHaveBeenCalledWith(403);
        expect(mockRes.json).toHaveBeenCalledWith({
            message: "Invalid or expired token",
        });
        expect(mockNext).not.toHaveBeenCalled();
    });

    it("should attach user to req and call next() when token is valid", () => {
        // Arrange
        const fakePayload: jwtHelper.JwtPayload = {
            userId: 1,
            email: "user@example.com",
            organizationId: 10,
            role: "admin",
        };

        mockReq.headers = { authorization: "Bearer valid_token" };
        vi.mocked(jwtHelper.verifyToken).mockReturnValue(fakePayload);

        // Act
        authenticateToken(mockReq as Request, mockRes as Response, mockNext);

        // Assert
        expect(mockReq.user).toEqual(fakePayload);
        expect(mockNext).toHaveBeenCalledTimes(1);
        expect(mockRes.status).not.toHaveBeenCalled();
    });
});
