import { api } from '../api/axiosInstance';
import type { Page } from '../types/common';
import type { CategoryRequest, CategoryResponse } from '../types/category';

export const categoryService = {
    getAll: async (
        page = 1,
        perPage = 10,
        sort = 'name',
        order: 'ASC' | 'DESC' = 'ASC',
        search = ''
    ): Promise<Page<CategoryResponse>> => {
        const res = await api.get<Page<CategoryResponse>>('/categories', {
            params: {
                page,
                perPage,
                sort,
                order,
                search: search.trim() || undefined,
            },
        });
        return res.data;
    },

    getById: async (id: number): Promise<CategoryResponse> => {
        const res = await api.get<CategoryResponse>(`/categories/${id}`);
        return res.data;
    },

    create: async (data: CategoryRequest): Promise<CategoryResponse> => {
        const res = await api.post<CategoryResponse>('/categories', data);
        return res.data;
    },

    update: async (id: number, data: CategoryRequest): Promise<CategoryResponse> => {
        const res = await api.put<CategoryResponse>(`/categories/${id}`, data);
        return res.data;
    },

    delete: async (id: number): Promise<void> => {
        await api.delete(`/categories/${id}`);
    },
};