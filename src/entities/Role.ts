import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, JoinTable, OneToMany } from "typeorm";
import { Permission } from "./Permission";
import { User } from "./User";
import { Invitation } from "./Invitation";

@Entity()
export class Role {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ unique: true })
    name!: string;

    @ManyToMany(() => Permission, (permission) => permission.roles)
    @JoinTable()
    permissions!: Permission[];

    @OneToMany(() => User, (user) => user.role)
    users!: User[];

    @OneToMany(() => Invitation, (invitation) => invitation.role)
    invitations!: Invitation[];
}
