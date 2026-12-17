import { SUPER_ADMIN, ADMIN } from '../constant/enum.js';

const ROLES = {
    [SUPER_ADMIN]: [
        "admin:create",
        "user:manage",
        "store:create",
        "store:get",
        "store:update",
        "store:delete",
        "product:create",
        "product:get",
        "product:update",
        "product:delete",
    ],
    [ADMIN]: [
        "user:manage",
        "store:get",
        "store:update",
        "product:create",
        "product:get",
        "product:update",
        "product:delete",
    ],
};

export function hasPermission(userRole, permission) {
    return ROLES[userRole]?.includes(permission) || false;
}

export { ROLES };
