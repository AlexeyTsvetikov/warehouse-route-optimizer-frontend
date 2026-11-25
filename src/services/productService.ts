import { api } from '../api/axiosInstance';
import type { Page } from '../types/common';
import type { ProductRequest, ProductResponse } from '../types/product';

export const productService = {
    getAll: async (
        page = 1,
        perPage = 10,
        sort = 'sku',
        order: 'ASC' | 'DESC' = 'ASC',
        search = '',
        category?: number
    ): Promise<Page<ProductResponse>> => {
        const res = await api.get<Page<ProductResponse>>('/products', {
            params: {
                page,
                perPage,
                sort,
                order,
                search: search.trim() || undefined,
                category: category || undefined,
            },
        });
        return res.data;
    },

    getById: async (id: number): Promise<ProductResponse> => {
        const res = await api.get<ProductResponse>(`/products/${id}`);
        return res.data;
    },

    create: async (data: ProductRequest): Promise<ProductResponse> => {
        const res = await api.post<ProductResponse>('/products', data);
        return res.data;
    },

    update: async (id: number, data: ProductRequest): Promise<ProductResponse> => {
        const res = await api.put<ProductResponse>(`/products/${id}`, data);
        return res.data;
    },

    delete: async (id: number): Promise<void> => {
        await api.delete(`/products/${id}`);
    },
};
