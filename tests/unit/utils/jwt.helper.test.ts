import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { generateToken, verifyToken, JwtPayload } from "../../../src/utils/jwt.helper";

describe("jwt.helper", () => {
    const originalEnv = process.env;
    const mockPayload: JwtPayload = {
        userId: 1,
        email: "test@example.com",
        organizationId: 42,
        role: "admin",
    };

    beforeEach(() => {
        // Reset process.env before each test
        process.env = { ...originalEnv, JWT_SECRET: "my-super-secret-test-key" };
    });

    afterEach(() => {
        // Restore process.env
        process.env = originalEnv;
    });

    describe("generateToken", () => {
        it("should generate a valid JWT string when JWT_SECRET is set", () => {
            const token = generateToken(mockPayload);

            expect(typeof token).toBe("string");
            expect(token.split(".").length).toBe(3); // Header.Payload.Signature
        });

        it("should throw an error if JWT_SECRET is not set", () => {
            delete process.env.JWT_SECRET;

            expect(() => generateToken(mockPayload)).toThrow(
                "JWT_SECRET environment variable is not set"
            );
        });
    });

    describe("verifyToken", () => {
        it("should decode and verify a token created with the same secret", () => {
            const token = generateToken(mockPayload);
            const decoded = verifyToken(token);

            expect(decoded.userId).toBe(mockPayload.userId);
            expect(decoded.email).toBe(mockPayload.email);
            expect(decoded.organizationId).toBe(mockPayload.organizationId);
            expect(decoded.role).toBe(mockPayload.role);
        });

        it("should throw an error if verifying an invalid token string", () => {
            expect(() => verifyToken("invalid.token.string")).toThrow();
        });

        it("should throw an error if JWT_SECRET is missing during verification", () => {
            const token = generateToken(mockPayload);
            delete process.env.JWT_SECRET;

            expect(() => verifyToken(token)).toThrow(
                "JWT_SECRET environment variable is not set"
            );
        });
    });
});
