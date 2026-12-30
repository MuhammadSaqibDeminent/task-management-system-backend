"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProfile = exports.loginUser = exports.registerUser = void 0;
// import entities and data source
const data_source_1 = require("../config/data-source");
const User_1 = require("../entities/User");
const Organization_1 = require("../entities/Organization");
const Role_1 = require("../entities/Role");
// import bcrypt
const bcrypt_1 = __importDefault(require("bcrypt"));
// import jwt helper
const jwt_helper_1 = require("../utils/jwt.helper");
const registerUser = async (req, res) => {
    const queryRunner = data_source_1.AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
        const { name, email, password, organizationName } = req.body;
        if (!name || !email || !password || !organizationName) {
            return res.status(400).json({ message: "All fields are required" });
        }
        const existingUser = await queryRunner.manager.findOne(User_1.User, { where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }
        const existingOrganization = await queryRunner.manager.findOne(Organization_1.Organization, { where: { name: organizationName } });
        if (existingOrganization) {
            return res.status(400).json({ message: "Organization already exists" });
        }
        const ownerRole = await queryRunner.manager.findOne(Role_1.Role, { where: { name: "owner" } });
        if (!ownerRole) {
            throw new Error("OWNER_ROLE_MISSING");
        }
        const hashedPassword = await bcrypt_1.default.hash(password, 10);
        const newOrganization = queryRunner.manager.create(Organization_1.Organization, {
            name: organizationName
        });
        const savedOrganization = await queryRunner.manager.save(newOrganization);
        const newUser = queryRunner.manager.create(User_1.User, {
            name,
            email,
            password: hashedPassword,
            organization: savedOrganization,
            role: ownerRole || undefined
        });
        const savedUser = await queryRunner.manager.save(newUser);
        savedOrganization.owner = savedUser;
        await queryRunner.manager.save(savedOrganization);
        await queryRunner.commitTransaction();
        const roleName = ownerRole?.name || "owner";
        const token = (0, jwt_helper_1.generateToken)({
            userId: savedUser.id,
            email: savedUser.email,
            organizationId: savedOrganization.id,
            role: roleName,
        });
        return res.status(201).json({
            message: "User registered successfully",
            token,
            user: {
                id: savedUser.id,
                name: savedUser.name,
                email: savedUser.email,
                organizationId: savedOrganization.id,
                role: roleName,
            },
        });
    }
    catch (error) {
        await queryRunner.rollbackTransaction();
        console.log("Registration error (rolled back):", error);
        if (error instanceof Error && error.message === "OWNER_ROLE_MISSING") {
            return res.status(500).json({ message: "Owner role not configured. Run `npm run seed:roles`" });
        }
        return res.status(500).json({ message: "Internal server error" });
    }
    finally {
        await queryRunner.release();
    }
};
exports.registerUser = registerUser;
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }
        const user = await data_source_1.AppDataSource.getRepository(User_1.User)
            .createQueryBuilder("user")
            .addSelect("user.password")
            .leftJoinAndSelect("user.organization", "organization")
            .leftJoinAndSelect("user.role", "role")
            .where("user.email = :email", { email })
            .getOne();
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        const isPasswordValid = await bcrypt_1.default.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        const roleName = user.role?.name || "";
        const token = (0, jwt_helper_1.generateToken)({
            userId: user.id,
            email: user.email,
            organizationId: user.organization?.id,
            role: roleName,
        });
        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                organizationId: user.organization?.id,
                role: roleName,
            },
        });
    }
    catch (error) {
        console.log("Login error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};
exports.loginUser = loginUser;
const getProfile = async (req, res) => {
    const userId = req.user?.userId;
    try {
        const user = await data_source_1.AppDataSource.getRepository(User_1.User).findOne({
            where: { id: userId },
            relations: { organization: true, role: true }
        });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json(user);
    }
    catch (error) {
        return res.status(500).json({ message: "Error fetching profile", error });
    }
};
exports.getProfile = getProfile;
