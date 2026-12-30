import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { AppDataSource } from "../config/data-source";
import { Invitation, InvitationStatus } from "../entities/Invitation";
import { Organization } from "../entities/Organization";
import { Role } from "../entities/Role";
import { User } from "../entities/User";
import { generateToken } from "../utils/jwt.helper";
import { verifyInvitationToken, InvitationPayload } from "../utils/invitation-token.helper";

const acceptInvitation = async (req: Request, res: Response) => {
    const { token, email, password } = req.body;

    if (!token || !email || !password) {
        return res.status(400).json({ message: "token, email and password are required" });
    }

    if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters long" });
    }

    let decoded: InvitationPayload & { type: string };
    try {
        decoded = verifyInvitationToken(token);
    } catch (error: any) {
        if (error.name === "TokenExpiredError") {
            return res.status(410).json({ message: "Invitation link has expired." });
        }
        return res.status(401).json({ message: "Invalid invitation token." });
    }

    try {
        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const invitationRepository = queryRunner.manager.getRepository(Invitation);
            const organizationRepository = queryRunner.manager.getRepository(Organization);
            const roleRepository = queryRunner.manager.getRepository(Role);
            const userRepository = queryRunner.manager.getRepository(User);

            const invitation = await invitationRepository.findOne({
                where: { token, status: InvitationStatus.PENDING },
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
                invitation.status = InvitationStatus.EXPIRED;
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

            const hashedPassword = await bcrypt.hash(password, 10);

            const newUser = userRepository.create({
                name: `${invitation.firstName} ${invitation.lastName}`,
                email: invitation.email,
                password: hashedPassword,
                organization,
                role,
            });

            const savedUser = await userRepository.save(newUser);

            invitation.status = InvitationStatus.ACCEPTED;
            invitation.acceptedAt = new Date();
            await invitationRepository.save(invitation);

            await queryRunner.commitTransaction();

            const authToken = generateToken({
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
        } catch (transactionError) {
            await queryRunner.rollbackTransaction();
            throw transactionError;
        } finally {
            await queryRunner.release();
        }
        
    } catch (error) {
        console.error("Error accepting invitation:", error);
        return res.status(500).json({ message: "An unexpected error occurred while processing the invitation" });
    }
};

export { acceptInvitation };
