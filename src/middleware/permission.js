import { SUPER_ADMIN, ADMIN } from '../constant/enum.js';

const ROLES = {
    [SUPER_ADMIN]: [
        "admin:create",
        "user:create",
        "user:get",
        "user:update",
        "user:delete",
        "store:create",
        "store:get",
        "store:update",
        "store:delete",
        "product:create",
        "product:get",
        "product:update",
        "product:delete",
        "order:get",
        "order:update",
    ],
    [ADMIN]: [
        "user:get",
        "user:update",
        "store:get",
        "store:update",
        "product:create",
        "product:get",
        "product:update",
        "product:delete",
        "order:get",
        "order:update",
    ],
};

export function hasPermission(userRole, permission) {
    return ROLES[userRole]?.includes(permission) || false;
}

export { ROLES };
