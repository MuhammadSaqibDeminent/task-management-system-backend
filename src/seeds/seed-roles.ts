import "reflect-metadata";
import { AppDataSource } from "../config/data-source";
import { Role } from "../entities/Role";
import { Permission } from "../entities/Permission";
import { User } from "../entities/User";
import { Organization } from "../entities/Organization";

const PERMISSIONS = [
    // Project
    { slug: "project:read", description: "View projects" },
    { slug: "project:create", description: "Create projects" },
    { slug: "project:update", description: "Update projects" },
    { slug: "project:delete", description: "Delete projects" },

    // Task
    { slug: "task:read", description: "View tasks" },
    { slug: "task:create", description: "Create tasks" },
    { slug: "task:update", description: "Update tasks" },
    { slug: "task:delete", description: "Delete tasks" },
    { slug: "task:assign", description: "Assign tasks to users" },
    { slug: "task:complete", description: "Mark tasks as completed" },

    // Label
    { slug: "label:read", description: "View labels" },
    { slug: "label:create", description: "Create labels" },
    { slug: "label:update", description: "Update labels" },
    { slug: "label:delete", description: "Delete labels" },

    // Comment
    { slug: "comment:read", description: "View comments" },
    { slug: "comment:create", description: "Create comments" },
    { slug: "comment:update", description: "Update own comments" },
    { slug: "comment:delete", description: "Delete own comments" },

    // Organization
    { slug: "organization:read", description: "View organization details" },
    { slug: "organization:update", description: "Update organization" },
    { slug: "organization:delete", description: "Delete organization" },

    // Members
    { slug: "member:read", description: "View organization members" },
    { slug: "member:invite", description: "Invite users to the organization" },
];

const ROLE_PERMISSIONS: Record<string, string[]> = {
    owner: PERMISSIONS.map((p) => p.slug),

    manager: [
        "project:read", "project:create", "project:update",
        "task:read", "task:create", "task:update", "task:assign", "task:complete",
        "label:read", "label:create", "label:update",
        "comment:read", "comment:create", "comment:update", "comment:delete",
        "organization:read",
        "member:read",
        "member:invite",
    ],

    developer: [
        "project:read",
        "task:read", "task:complete",
        "label:read",
        "comment:read", "comment:create", "comment:update", "comment:delete",
        "organization:read",
        "member:read",
    ],
};

const seed = async () => {
    try {
        await AppDataSource.initialize();
        console.log("Database connected for seeding...");

        const permissionRepo = AppDataSource.getRepository(Permission);
        const roleRepo = AppDataSource.getRepository(Role);
        const userRepo = AppDataSource.getRepository(User);
        const orgRepo = AppDataSource.getRepository(Organization);

        // 1. Upsert all permissions
        const savedPermissions: Record<string, Permission> = {};
        for (const p of PERMISSIONS) {
            let permission = await permissionRepo.findOne({ where: { slug: p.slug } });
            if (!permission) {
                permission = permissionRepo.create(p);
                permission = await permissionRepo.save(permission);
                console.log(`  Created permission: ${p.slug}`);
            } else {
                permission.description = p.description;
                permission = await permissionRepo.save(permission);
            }
            savedPermissions[p.slug] = permission;
        }
        console.log(`${Object.keys(savedPermissions).length} permissions ready.`);

        // 2. Upsert roles and assign permissions
        const savedRoles: Record<string, Role> = {};
        for (const [roleName, permSlugs] of Object.entries(ROLE_PERMISSIONS)) {
            let role = await roleRepo.findOne({ where: { name: roleName }, relations: { permissions: true } });
            if (!role) {
                role = roleRepo.create({ name: roleName });
                console.log(`  Created role: ${roleName}`);
            }
            role.permissions = permSlugs.map((slug) => savedPermissions[slug]);
            role = await roleRepo.save(role);
            savedRoles[roleName] = role;
        }
        console.log(`${Object.keys(savedRoles).length} roles ready.`);

        // 3. Assign "owner" role to existing organization owners who don't have a role
        const organizations = await orgRepo.find({ relations: { owner: true } });
        let assignedCount = 0;
        for (const org of organizations) {
            if (org.owner) {
                const user = await userRepo.findOne({ where: { id: org.owner.id }, relations: { role: true } });
                if (user && !user.role) {
                    user.role = savedRoles["owner"];
                    await userRepo.save(user);
                    assignedCount++;
                    console.log(`  Assigned "owner" role to user: ${user.email}`);
                }
            }
        }
        console.log(`${assignedCount} existing owner(s) updated.`);

        console.log("\n Seed completed successfully!");
        process.exit(0);
    } catch (error) {
        console.error(" Seed failed:", error);
        process.exit(1);
    }
};

seed();
