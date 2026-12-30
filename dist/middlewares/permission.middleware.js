"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearPermissionCache = exports.checkPermission = void 0;
const data_source_1 = require("../config/data-source");
const Role_1 = require("../entities/Role");
let permissionCache = {};
const loadPermissions = async () => {
    const roles = await data_source_1.AppDataSource.getRepository(Role_1.Role).find({
        relations: { permissions: true },
    });
    const cache = {};
    for (const role of roles) {
        cache[role.name] = role.permissions.map((p) => p.slug);
    }
    return cache;
};
const checkPermission = (requiredPermission) => {
    return async (req, res, next) => {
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
        }
        catch (error) {
            console.error("Failed to load permissions:", error);
            return res.status(503).json({ message: "Permission service unavailable. Please try again later." });
        }
    };
};
exports.checkPermission = checkPermission;
const clearPermissionCache = () => {
    permissionCache = {};
};
exports.clearPermissionCache = clearPermissionCache;
