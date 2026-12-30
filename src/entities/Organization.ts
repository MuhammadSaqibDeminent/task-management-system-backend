import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn, OneToMany } from "typeorm";
import { User } from "./User";
import { Project } from "./Project";
import { Task } from "./Task";
import { Label } from "./Label";
import { Comment } from "./Comment";
import { Invitation } from "./Invitation";

@Entity()
export class Organization {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ unique: true })
    name!: string;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    @OneToOne(() => User, (user) => user.ownedOrganization, { nullable: true, onDelete: "SET NULL" })
    @JoinColumn()
    owner!: User;

    @OneToMany(() => User, (user) => user.organization)
    members!: User[];

    @OneToMany(() => Project, (project) => project.organization)
    projects!: Project[];

    @OneToMany(() => Task, (task) => task.organization)
    tasks!: Task[];

    @OneToMany(() => Label, (label) => label.organization)
    labels!: Label[];

    @OneToMany(() => Comment, (comment) => comment.organization)
    comments!: Comment[];

    @OneToMany(() => Invitation, (invitation) => invitation.organization)
    invitations!: Invitation[];
}
