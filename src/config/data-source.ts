import "reflect-metadata";
import { DataSource } from "typeorm";
import dotenv from "dotenv";
import { User } from "../entities/User";
import { Organization } from "../entities/Organization";
import { Project } from "../entities/Project";
import { Task } from "../entities/Task";
import { Comment } from "../entities/Comment";
import { Label } from "../entities/Label";
import { Role } from "../entities/Role";
import { Permission } from "../entities/Permission";
import { Invitation } from "../entities/Invitation";

dotenv.config();

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,

    synchronize: true,
    logging: false,

    entities: [User, Organization, Project, Task, Comment, Label, Role, Permission, Invitation],
    migrations: [],
    subscribers: [],
});