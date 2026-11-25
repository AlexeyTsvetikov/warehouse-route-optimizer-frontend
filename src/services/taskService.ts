import { api } from '../api/axiosInstance';
import type { Page } from '../types/common';
import type {
    WarehouseTaskRequest,
    WarehouseTaskResponse,
    WarehouseTaskStatus,
} from '../types/task';

export const taskService = {
    getAll: async (
        page = 1,
        perPage = 10,
        sort = 'createdAt',
        order: 'ASC' | 'DESC' = 'DESC',
        search = '',
        status?: WarehouseTaskStatus | ''
    ): Promise<Page<WarehouseTaskResponse>> => {
        const res = await api.get<Page<WarehouseTaskResponse>>('/tasks', {
            params: {
                page,
                perPage,
                sort,
                order,
                search: search.trim() || undefined,
                status: status || undefined,
            },
        });
        return res.data;
    },

    getByUser: async (
        username: string,
        statuses?: WarehouseTaskStatus[],
        page = 1,
        perPage = 20
    ): Promise<Page<WarehouseTaskResponse>> => {
        const res = await api.get<Page<WarehouseTaskResponse>>(`/tasks/user/${username}`, {
            params: {
                statuses: statuses && statuses.length > 0 ? statuses : undefined,
                page,
                perPage,
            },
            paramsSerializer: {
                indexes: null,
            },
        });
        return res.data;
    },

    getById: async (id: number): Promise<WarehouseTaskResponse> => {
        const res = await api.get<WarehouseTaskResponse>(`/tasks/${id}`);
        return res.data;
    },

    create: async (data: WarehouseTaskRequest): Promise<WarehouseTaskResponse> => {
        const res = await api.post<WarehouseTaskResponse>('/tasks', data);
        return res.data;
    },

    update: async (id: number, data: WarehouseTaskRequest): Promise<WarehouseTaskResponse> => {
        const res = await api.put<WarehouseTaskResponse>(`/tasks/${id}`, data);
        return res.data;
    },

    delete: async (id: number): Promise<void> => {
        await api.delete(`/tasks/${id}`);
    },

    assign: async (id: number, username: string): Promise<WarehouseTaskResponse> => {
        const res = await api.patch<WarehouseTaskResponse>(`/tasks/${id}/assign`, null, {
            params: { username },
        });
        return res.data;
    },

    takeAll: async (): Promise<{ taken: number }> => {
        const res = await api.post<{ taken: number }>('/tasks/take-all');
        return res.data;
    },

    start: async (id: number): Promise<WarehouseTaskResponse> => {
        const res = await api.patch<WarehouseTaskResponse>(`/tasks/${id}/start`);
        return res.data;
    },

    complete: async (id: number, confirmedQuantity?: number): Promise<WarehouseTaskResponse> => {
        const res = await api.patch<WarehouseTaskResponse>(`/tasks/${id}/complete`, null, {
            params: confirmedQuantity != null ? { confirmedQuantity } : undefined,
        });
        return res.data;
    },
};
