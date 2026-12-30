import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, ManyToOne, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { Task } from "./Task";
import { Organization } from "./Organization";
import { User } from "./User";

@Entity()
export class Label {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    @ManyToOne(() => Organization, (organization) => organization.labels)
    organization!: Organization;

    @ManyToMany(() => Task, (task) => task.labels)
    tasks!: Task[];

    @ManyToOne(() => User, (user) => user.createdLabels, { onDelete: "SET NULL", nullable: true })
    createdBy!: User | null;
}