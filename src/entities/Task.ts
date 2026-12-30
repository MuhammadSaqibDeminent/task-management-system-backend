import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn, ManyToMany, JoinTable } from "typeorm";
import { Organization } from "./Organization";
import { Project } from "./Project";
import { User } from "./User";
import { Comment } from "./Comment";
import { Label } from "./Label";

export enum TaskStatus {
    PENDING = 0,
    ACTIVE = 1,
    COMPLETED = 2
}

@Entity()
export class Task {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string;

    @Column()
    description!: string;

    @Column({ type: "int", default: TaskStatus.PENDING })
    status!: number;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    @ManyToOne(() => Project, (project) => project.tasks, { onDelete: "CASCADE" })
    project!: Project;

    @ManyToOne(() => User, (user) => user.tasks, { onDelete: "SET NULL", nullable: true })
    assignee!: User | null;

    @ManyToOne(() => User, { onDelete: "SET NULL", nullable: true })
    completedBy!: User | null;

    @ManyToOne(() => Organization, (org) => org.tasks, { onDelete: "CASCADE" })
    organization!: Organization;

    @OneToMany(() => Comment, (comment) => comment.task)
    comments!: Comment[];

    @ManyToMany(() => Label, (label) => label.tasks)
    @JoinTable()
    labels!: Label[];
}