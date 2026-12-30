import jwt from "jsonwebtoken";

export interface InvitationPayload {
    email: string;
    organizationId: number;
    roleId: number;
}

const generateInvitationToken = (payload: InvitationPayload, expiresIn: string): string => {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET is not set");

    const tokenData = {
        ...payload,
        type: "invitation",
    };

    return jwt.sign(tokenData, secret, { expiresIn } as jwt.SignOptions);
};

const verifyInvitationToken = (token: string) => {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET is not set");

    const decoded = jwt.verify(token, secret) as InvitationPayload & { type: string };

    if (decoded.type !== "invitation") {
        throw new Error("Invalid token type: expected invitation token");
    }

    return decoded;
};

export { generateInvitationToken, verifyInvitationToken };