"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.acceptInvitation = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const data_source_1 = require("../config/data-source");
const Invitation_1 = require("../entities/Invitation");
const Organization_1 = require("../entities/Organization");
const Role_1 = require("../entities/Role");
const User_1 = require("../entities/User");
const jwt_helper_1 = require("../utils/jwt.helper");
const invitation_token_helper_1 = require("../utils/invitation-token.helper");
const acceptInvitation = async (req, res) => {
    const { token, email, password } = req.body;
    if (!token || !email || !password) {
        return res.status(400).json({ message: "token, email and password are required" });
    }
    if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters long" });
    }
    let decoded;
    try {
        decoded = (0, invitation_token_helper_1.verifyInvitationToken)(token);
    }
    catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(410).json({ message: "Invitation link has expired." });
        }
        return res.status(401).json({ message: "Invalid invitation token." });
    }
    try {
        const queryRunner = data_source_1.AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const invitationRepository = queryRunner.manager.getRepository(Invitation_1.Invitation);
            const organizationRepository = queryRunner.manager.getRepository(Organization_1.Organization);
            const roleRepository = queryRunner.manager.getRepository(Role_1.Role);
            const userRepository = queryRunner.manager.getRepository(User_1.User);
            const invitation = await invitationRepository.findOne({
                where: { token, status: Invitation_1.InvitationStatus.PENDING },
                relations: { organization: true, role: true },
            });
            if (!invitation) {
                return res.status(400).json({ message: "Invitation token is invalid, expired, or already processed" });
            }
            if (email !== invitation.email) {
                return res.status(400).json({ message: "Email does not match the invitation" });
            }
            const now = new Date();
            if (invitation.expiresAt && invitation.expiresAt < now) {
                invitation.status = Invitation_1.InvitationStatus.EXPIRED;
                await invitationRepository.save(invitation);
                await queryRunner.commitTransaction();
                return res.status(410).json({ message: "Invitation has expired" });
            }
            const existingUser = await userRepository.findOne({ where: { email: invitation.email } });
            if (existingUser) {
                await queryRunner.rollbackTransaction();
                return res.status(409).json({ message: "A user with this email already exists" });
            }
            const organization = await organizationRepository.findOne({ where: { id: invitation.organization.id } });
            if (!organization) {
                await queryRunner.rollbackTransaction();
                return res.status(404).json({ message: "Organization not found" });
            }
            const role = await roleRepository.findOne({ where: { id: invitation.role.id } });
            if (!role) {
                await queryRunner.rollbackTransaction();
                return res.status(404).json({ message: "Role not found" });
            }
            const hashedPassword = await bcrypt_1.default.hash(password, 10);
            const newUser = userRepository.create({
                name: `${invitation.firstName} ${invitation.lastName}`,
                email: invitation.email,
                password: hashedPassword,
                organization,
                role,
            });
            const savedUser = await userRepository.save(newUser);
            invitation.status = Invitation_1.InvitationStatus.ACCEPTED;
            invitation.acceptedAt = new Date();
            await invitationRepository.save(invitation);
            await queryRunner.commitTransaction();
            const authToken = (0, jwt_helper_1.generateToken)({
                userId: savedUser.id,
                email: savedUser.email,
                organizationId: organization.id,
                role: role.name,
            });
            return res.status(201).json({
                message: "Invitation accepted successfully. User account created.",
                token: authToken,
                user: {
                    id: savedUser.id,
                    name: savedUser.name,
                    email: savedUser.email,
                    organizationId: organization.id,
                    role: role.name,
                },
            });
        }
        catch (transactionError) {
            await queryRunner.rollbackTransaction();
            throw transactionError;
        }
        finally {
            await queryRunner.release();
        }
    }
    catch (error) {
        console.error("Error accepting invitation:", error);
        return res.status(500).json({ message: "An unexpected error occurred while processing the invitation" });
    }
};
exports.acceptInvitation = acceptInvitation;
