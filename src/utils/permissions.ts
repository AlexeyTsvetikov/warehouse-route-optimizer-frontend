import type { AuthUserResponse } from '../types/auth';

export const hasRole = (user: AuthUserResponse | null, ...roles: string[]): boolean => {
    if (!user?.roles) return false;
    return user.roles.some((role) => roles.includes(role));
};

export const canManageCatalog = (user: AuthUserResponse | null): boolean => {
    return hasRole(user, 'ROLE_ADMIN', 'ROLE_MANAGER');
};

export const canManageUsers = (user: AuthUserResponse | null): boolean => {
    return hasRole(user, 'ROLE_ADMIN');
};