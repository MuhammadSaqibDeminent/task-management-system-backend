import { Request, Response } from "express";
import { AppDataSource } from "../config/data-source";

// import entities
import { Invitation, InvitationStatus } from "../entities/Invitation";
import { Organization } from "../entities/Organization";
import { Role } from "../entities/Role";
import { User } from "../entities/User";

// import helpers / services
import { clamp } from  "../utils/math-helper"
import { sendInvitationEmail } from "../services/email.service";
import { generateInvitationToken, verifyInvitationToken } from "../utils/invitation-token.helper";

// constants
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

const normalizeInvitationStatus = async (organizationId: number) => {
    const repository = AppDataSource.getRepository(Invitation);
    const pendingInvitations = await repository.find({
        where: {
            organization: { id: organizationId },
            status: InvitationStatus.PENDING,
        },
        relations: { organization: true },
    });

    const now = new Date();
    const expiredIds: number[] = [];

    for (const invitation of pendingInvitations) {
        if (!invitation.expiresAt || invitation.expiresAt <= now) {
            expiredIds.push(invitation.id);
        }
    }

    if (expiredIds.length > 0) {
        await repository.update(expiredIds, {
            status: InvitationStatus.EXPIRED,
            updatedAt: now,
        });
    }
};

const getAllInvitations = async (req: Request, res: Response) => {
    const organizationId = req.user?.organizationId;

    if (!organizationId) {
        return res.status(400).json({ message: "Organization ID missing from token" });
    }

    const page = clamp(Number(req.query.page || 1), 1, Number.MAX_SAFE_INTEGER);
    const limit = clamp(Number(req.query.limit || 10), 1, 100);
    const statusFilter = req.query.status ? Number(req.query.status) : undefined;
    const search = typeof req.query.search === "string" ? req.query.search.trim().toLowerCase() : "";

    try {
        await normalizeInvitationStatus(organizationId);

        const respository =  AppDataSource.getRepository(Invitation);
        const queryBuilder = respository.createQueryBuilder("invitation")
            .leftJoinAndSelect("invitation.organization", "organization")
            .leftJoinAndSelect("invitation.createdBy", "createdBy")
            .leftJoinAndSelect("invitation.role", "role")
            .where("organization.id = :organizationId", {organizationId})
            .orderBy("invitation.createdAt", "DESC")
            .skip((page - 1) * limit)
            .take(limit);

        if (statusFilter !== undefined && !Number.isNaN(statusFilter)) {
            queryBuilder.andWhere("invitation.status = :status", {status: statusFilter});
        }

        if (search) {
            queryBuilder.andWhere(
                "LOWER(invitation.firstName) LIKE :search OR LOWER(invitation.lastName) LIKE :search OR LOWER(invitation.email) LIKE :search",
                {search: `%${search}%`}
            );
        }

        const [items, total] = await queryBuilder.getManyAndCount();

        return res.status(200).json({
            data: items.map((invitation) => ({
                id: invitation.id,
                firstName: invitation.firstName,
                lastName: invitation.lastName,
                email: invitation.email,
                organization: invitation.organization,
                role: invitation.role,
                createdBy: invitation.createdBy,
                status: invitation.status,
                expiresAt: invitation.expiresAt,
                acceptedAt: invitation.acceptedAt,
                cancelledAt: invitation.cancelledAt,
                createdAt: invitation.createdAt,
                updatedAt: invitation.updatedAt,
            })),
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error("Error fetching invitations:", error);
        return res.status(500).json({ message: "Error fetching invitations", error });
    }
};

const createInvitation = async (req: Request, res: Response) => {
    const organizationId = req.user?.organizationId;
    const createdByUserId = req.user?.userId;

    if (!organizationId || !createdByUserId) {
        return res.status(400).json({ message: "Organization or user context missing from token" });
    }

    const { firstName, lastName, email, roleId } = req.body;

    if (!firstName || !lastName || !email || !roleId) {
        return res.status(400).json({ message: "firstName, lastName, email and roleId are required" });
    }

    try {
        const existingUser = await AppDataSource.getRepository(User).findOne({ where: { email } });
        if (existingUser) {
            return res.status(409).json({ message: "A user with this email already exists in the system" });
        }

        const organization = await AppDataSource.getRepository(Organization).findOne({ where: { id: organizationId } });
        if (!organization) {
            return res.status(404).json({ message: "Organization not found" });
        }

        const role = await AppDataSource.getRepository(Role).findOne({ where: { id: roleId } });
        if (!role) {
            return res.status(404).json({ message: "Role not found" });
        }

        const existingInvitation = await AppDataSource.getRepository(Invitation).findOne({
            where: {
                email,
                organization: { id: organizationId },
                status: InvitationStatus.PENDING,
            },
            relations: { organization: true },
        });

        if (existingInvitation) {
            return res.status(409).json({
                message: "An active invitation already exists for this email in this organization",
                invitationId: existingInvitation.id,
            });
        }

        const createdBy = await AppDataSource.getRepository(User).findOne({ where: { id: createdByUserId } });
        if (!createdBy) {
            return res.status(404).json({ message: "Inviter user not found" });
        }

        const token = generateInvitationToken(
            { email, organizationId, roleId },
            `${process.env.INVITATION_TTL_HOURS}h`
        );
        const expiresAt = new Date(Date.now() + Number(process.env.INVITATION_TTL_HOURS) * 60 * 60 * 1000);

        const invitation = AppDataSource.getRepository(Invitation).create({
            firstName,
            lastName,
            email,
            organization,
            role,
            createdBy,
            token,
            status: InvitationStatus.PENDING,
            expiresAt,
        });

        await sendInvitationEmail({ firstName, lastName, email, organizationName: organization.name, role: role.name, token, expiresAt });

        const savedInvitation = await AppDataSource.getRepository(Invitation).save(invitation);

        const invitationLink = `${FRONTEND_URL}/accept-invitation?token=${encodeURIComponent(savedInvitation.token)}`;

        return res.status(201).json({
            message: "Invitation sent successfully",
            invitation: {
                id: savedInvitation.id,
                firstName: savedInvitation.firstName,
                lastName: savedInvitation.lastName,
                email: savedInvitation.email,
                status: savedInvitation.status,
                expiresAt: savedInvitation.expiresAt,
                invitationLink,
            },
        });
    } catch (error) {
        console.error("Error creating invitation:", error);
        return res.status(500).json({ message: "Error creating invitation", error });
    }
};

const cancelInvitation = async (req: Request, res: Response) => {
    const organizationId = req.user?.organizationId;
    const invitationId = Number(req.params.id);

    if (!organizationId) {
        return res.status(400).json({ message: "Organization ID missing from token" });
    }

    if (!invitationId) {
        return res.status(400).json({ message: "Invitation ID is required" });
    }

    try {
        const invitation = await AppDataSource.getRepository(Invitation).findOne({
            where: {
                id: invitationId,
                organization: { id: organizationId },
            },
            relations: { organization: true },
        });

        if (!invitation) {
            return res.status(404).json({ message: "Invitation not found" });
        }

        if (invitation.status === InvitationStatus.CANCELLED) {
            return res.status(409).json({ message: "Invitation is already cancelled" });
        }

        if (invitation.status === InvitationStatus.ACCEPTED || invitation.status === InvitationStatus.EXPIRED) {
            return res.status(409).json({ message: "Only pending invitations can be cancelled" });
        }

        invitation.status = InvitationStatus.CANCELLED;
        invitation.cancelledAt = new Date();
        await AppDataSource.getRepository(Invitation).save(invitation);

        return res.status(200).json({
            message: "Invitation cancelled successfully",
            invitationId: invitation.id,
            status: invitation.status,
        });
    } catch (error) {
        console.error("Error cancelling invitation:", error);
        return res.status(500).json({ message: "Error cancelling invitation", error });
    }
};

const getInvitationById = async (req: Request, res: Response) => {
    const organizationId = req.user?.organizationId;
    const invitationId = Number(req.params.id);

    if (!organizationId) {
        return res.status(400).json({ message: "Organization ID missing from token" });
    }

    try {
        const invitation = await AppDataSource.getRepository(Invitation).findOne({
            where: {
                id: invitationId,
                organization: { id: organizationId },
            },
            relations: { organization: true, role: true, createdBy: true },
        });

        if (!invitation) {
            return res.status(404).json({ message: "Invitation not found" });
        }

        return res.status(200).json(invitation);
    } catch (error) {
        console.error("Error fetching invitation:", error);
        return res.status(500).json({ message: "Error fetching invitation", error });
    }
};

const verifyInviteToken = async (req: Request, res: Response) => {
    const token = String(req.params.token);

    if (!token) {
        return res.status(400).json({ message: "Token is required" });
    }

    try {
        let decodedPayload;

        try {
            decodedPayload = verifyInvitationToken(token);
        } catch (error: any) {
            return res.status(401).json({ message: "Invalid or expired invitation token." });
        }

        const invitation = await AppDataSource.getRepository(Invitation).findOne({
            where: { token },
        });

        if (!invitation) {
            return res.status(404).json({ message: "Invitation not found" });
        }

        if (invitation.status === InvitationStatus.CANCELLED) {
            return res.status(409).json({ message: "Invitation has been cancelled" });
        }

        if (invitation.status === InvitationStatus.ACCEPTED) {
            return res.status(409).json({ message: "Invitation has already been accepted" });
        }

        return res.status(200).json({
            message: "Invitation verified successfully",
            id: invitation.id,
            firstName: invitation.firstName,
            lastName: invitation.lastName,
            email: invitation.email,
            organization: invitation.organization.name,
            role: invitation.role.name,
        });
    } catch (error) {
        console.error("Error verifying invitation token:", error);
        return res.status(500).json({ message: "Error verifying invitation token", error });
    }
};

export { getAllInvitations, createInvitation, cancelInvitation, getInvitationById, verifyInviteToken };
