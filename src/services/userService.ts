import { api } from '../api/axiosInstance';
import type { Page } from '../types/common';
import type {
    ChangePasswordRequest,
    Role,
    UserCreateRequest,
    UserResponse,
    UserUpdateRequest,
} from '../types/user';

export const userService = {
    getAll: async (
        page = 1,
        perPage = 10,
        sort = 'username',
        order: 'ASC' | 'DESC' = 'ASC',
        search = '',
        role?: Role | ''
    ): Promise<Page<UserResponse>> => {
        const res = await api.get<Page<UserResponse>>('/users', {
            params: {
                page,
                perPage,
                sort,
                order,
                search: search.trim() || undefined,
                role: role || undefined,
            },
        });
        return res.data;
    },

    getById: async (id: number): Promise<UserResponse> => {
        const res = await api.get<UserResponse>(`/users/${id}`);
        return res.data;
    },

    create: async (data: UserCreateRequest): Promise<UserResponse> => {
        const res = await api.post<UserResponse>('/users', data);
        return res.data;
    },

    update: async (id: number, data: UserUpdateRequest): Promise<UserResponse> => {
        const res = await api.put<UserResponse>(`/users/${id}`, data);
        return res.data;
    },

    delete: async (id: number): Promise<void> => {
        await api.delete(`/users/${id}`);
    },

    changePasswordForUser: async (id: number, data: ChangePasswordRequest): Promise<void> => {
        await api.post(`/users/${id}/change-password`, data);
    },

    changeOwnPassword: async (data: ChangePasswordRequest): Promise<void> => {
        await api.post('/users/change-password/self', data);
    },
};
