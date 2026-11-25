import { api } from '../api/axiosInstance';
import type { Page } from '../types/common';
import type { StockResponse } from '../types/product';

export const stockService = {
    getByProduct: async (productId: number): Promise<StockResponse[]> => {
        const res = await api.get<StockResponse[]>(`/stocks/product/${productId}`);
        return res.data;
    },

    getAll: async (
        page = 1,
        perPage = 10,
        search = '',
        location = ''
    ): Promise<Page<StockResponse>> => {
        const res = await api.get<Page<StockResponse>>('/stocks', {
            params: {
                page,
                perPage,
                search: search.trim() || undefined,
                location: location.trim() || undefined,
            },
        });
        return res.data;
    },
};
