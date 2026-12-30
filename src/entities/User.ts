import { Entity, PrimaryGeneratedColumn, Column, OneToMany, OneToOne, CreateDateColumn, UpdateDateColumn, ManyToOne } from "typeorm";
import { Organization } from "./Organization";
import { Project } from "./Project";
import { Task } from "./Task";
import { Comment } from "./Comment";
import { Role } from "./Role";
import { Invitation } from "./Invitation";
import { Label } from "./Label";

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string;

    @Column({ unique: true })
    email!: string;

    @Column({ select: false })
    password!: string;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    @OneToMany(() => Project, (project) => project.projectOwner)
    projects!: Project[];

    @OneToMany(() => Task, (task) => task.assignee)
    tasks!: Task[];

    @OneToMany(() => Comment, (comment) => comment.user)
    comments!: Comment[];

    

    @OneToMany(() => Invitation, (invitation) => invitation.createdBy)
    invitations!: Invitation[];

    @OneToMany(() => Label, (label) => label.createdBy)
    createdLabels!: Label[];

    @ManyToOne(() => Organization, (org) => org.members, { nullable: true })
    organization!: Organization;

    @OneToOne(() => Organization, (org) => org.owner)
    ownedOrganization?: Organization;

    @ManyToOne(() => Role, (role) => role.users, { nullable: true, eager: true })
    role!: Role | null;
}