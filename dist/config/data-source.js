"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const dotenv_1 = __importDefault(require("dotenv"));
const User_1 = require("../entities/User");
const Organization_1 = require("../entities/Organization");
const Project_1 = require("../entities/Project");
const Task_1 = require("../entities/Task");
const Comment_1 = require("../entities/Comment");
const Label_1 = require("../entities/Label");
const Role_1 = require("../entities/Role");
const Permission_1 = require("../entities/Permission");
const Invitation_1 = require("../entities/Invitation");
dotenv_1.default.config();
exports.AppDataSource = new typeorm_1.DataSource({
    type: "postgres",
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    synchronize: true,
    logging: false,
    entities: [User_1.User, Organization_1.Organization, Project_1.Project, Task_1.Task, Comment_1.Comment, Label_1.Label, Role_1.Role, Permission_1.Permission, Invitation_1.Invitation],
    migrations: [],
    subscribers: [],
});
