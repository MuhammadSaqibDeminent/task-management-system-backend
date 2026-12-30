import jwt from "jsonwebtoken";

interface JwtPayload {
    userId: number;
    email: string;
    organizationId: number;
    role: string;
}

const generateToken = (payload: JwtPayload): string => {
    const secret = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_EXPIRES_IN || "7d";

    if (!secret) {
        throw new Error("JWT_SECRET environment variable is not set");
    }

    return jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions);
};

const verifyToken = (token: string): JwtPayload => {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT_SECRET environment variable is not set");
    }

    return jwt.verify(token, secret) as JwtPayload;
};

export { generateToken, verifyToken, JwtPayload };
