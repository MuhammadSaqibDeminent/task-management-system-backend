import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { Task } from "./Task";
import { User } from "./User";
import { Organization } from "./Organization";

@Entity()
export class Comment {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    commentMessage!: string;

    @ManyToOne(() => Task, (task) => task.comments, { onDelete: "CASCADE" })
    task!: Task;

    @ManyToOne(() => User, (user) => user.comments, { onDelete: "CASCADE" })
    user!: User;

    @ManyToOne(() => Organization, (org) => org.comments, { onDelete: "CASCADE" })
    organization!: Organization;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}