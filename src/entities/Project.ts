import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { Organization } from "./Organization";
import { User } from "./User";
import { Task } from "./Task";

@Entity()
export class Project {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string;

    @Column()
    description!: string;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    @ManyToOne(() => User, (user) => user.projects, { onDelete: "CASCADE" })
    projectOwner!: User;

    @ManyToOne(() => Organization, (org) => org.projects, { onDelete: "CASCADE" })
    organization!: Organization;

    @OneToMany(() => Task, (task) => task.project)
    tasks!: Task[];
}