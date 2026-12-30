import { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../config/data-source";
import { Role } from "../entities/Role";

let permissionCache: Record<string, string[]> = {};

const loadPermissions = async (): Promise<Record<string, string[]>> => {
    const roles = await AppDataSource.getRepository(Role).find({
        relations: { permissions: true },
    });

    const cache: Record<string, string[]> = {};
    for (const role of roles) {
        cache[role.name] = role.permissions.map((p) => p.slug);
    }

    return cache;
};

export const checkPermission = (requiredPermission: string) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        const roleName = req.user?.role;

        if (!roleName) {
            return res.status(403).json({ message: "Access denied. No role assigned." });
        }

        try {
            if (Object.keys(permissionCache).length === 0) {
                permissionCache = await loadPermissions();
            }

            const rolePermissions = permissionCache[roleName];
            if (!rolePermissions) {
                return res.status(403).json({ message: "Access denied. Invalid role." });
            }

            if (!rolePermissions.includes(requiredPermission)) {
                return res.status(403).json({ message: `Access denied. Missing permission: ${requiredPermission}` });
            }

            next();
        } catch (error) {
            console.error("Failed to load permissions:", error);
            return res.status(503).json({ message: "Permission service unavailable. Please try again later." });
        }
    };
};

export const clearPermissionCache = () => {
    permissionCache = {};
};
