"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyInvitationToken = exports.generateInvitationToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const generateInvitationToken = (payload, expiresIn) => {
    const secret = process.env.JWT_SECRET;
    if (!secret)
        throw new Error("JWT_SECRET is not set");
    const tokenData = {
        ...payload,
        type: "invitation",
    };
    return jsonwebtoken_1.default.sign(tokenData, secret, { expiresIn });
};
exports.generateInvitationToken = generateInvitationToken;
const verifyInvitationToken = (token) => {
    const secret = process.env.JWT_SECRET;
    if (!secret)
        throw new Error("JWT_SECRET is not set");
    const decoded = jsonwebtoken_1.default.verify(token, secret);
    if (decoded.type !== "invitation") {
        throw new Error("Invalid token type: expected invitation token");
    }
    return decoded;
};
exports.verifyInvitationToken = verifyInvitationToken;
