export type Role = 'ADMIN' | 'MANAGER' | 'OPERATOR' | 'DRIVER' | 'PICKER';

export const ALL_ROLES: Role[] = ['ADMIN', 'MANAGER', 'OPERATOR', 'DRIVER', 'PICKER'];

export const ROLE_LABELS: Record<Role, string> = {
    ADMIN: 'Администратор',
    MANAGER: 'Менеджер',
    OPERATOR: 'Оператор',
    DRIVER: 'Водитель',
    PICKER: 'Сборщик',
};

export interface UserCreateRequest {
    username: string;
    password: string;
    firstName: string | null;
    lastName: string | null;
    role: Role;
}

export interface UserUpdateRequest {
    username: string;
    firstName: string | null;
    lastName: string | null;
    role: Role;
}

export interface UserResponse {
    id: number;
    username: string;
    firstName: string | null;
    lastName: string | null;
    role: Role;
    lastKnownX: number | null;
    lastKnownY: number | null;
}

export interface ChangePasswordRequest {
    oldPassword: string;
    newPassword: string;
}
