import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';
import { User } from './User';
import { Organization } from './Organization';
import { Role } from './Role';

export enum InvitationStatus {
    PENDING = 0,
    ACCEPTED = 1,
    EXPIRED = 2,
    CANCELLED = 3,
}

@Entity()
export class Invitation {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    firstName!: string;

    @Column()
    lastName!: string;

    @Column()
    email!: string;

    @ManyToOne(() => Organization, (organization) => organization.invitations, { nullable: false, onDelete: 'CASCADE', eager: true })
    organization!: Organization;

    @ManyToOne(() => Role, (role) => role.invitations, { nullable: false, eager: true })
    role!: Role;

    @ManyToOne(() => User, (user) => user.invitations, { nullable: false, onDelete: 'CASCADE', eager: true })
    createdBy!: User;

    @Column({ unique: true })
    token!: string;

    @Column({ type: 'int', enum: InvitationStatus, default: InvitationStatus.PENDING })
    status!: InvitationStatus;

    @Column({ type: 'timestamptz', nullable: true })
    expiresAt!: Date | null;

    @Column({ type: 'timestamptz', nullable: true })
    acceptedAt!: Date | null;

    @Column({ type: 'timestamptz', nullable: true })
    cancelledAt!: Date | null;

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt!: Date;

    @UpdateDateColumn({ type: 'timestamptz' })
    updatedAt!: Date;
}