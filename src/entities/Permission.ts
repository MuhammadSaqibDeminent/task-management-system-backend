import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from "typeorm";
import { Role } from "./Role";

@Entity()
export class Permission {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ unique: true })
    slug!: string;

    @Column()
    description!: string;

    @ManyToMany(() => Role, (role) => role.permissions)
    roles!: Role[];
}
