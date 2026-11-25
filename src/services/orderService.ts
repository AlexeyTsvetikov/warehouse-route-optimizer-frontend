import { api } from '../api/axiosInstance';
import type { Page } from '../types/common';
import type {
    OrderItemRequest,
    OrderItemResponse,
    OrderRequest,
    OrderResponse,
    OrderStatus,
} from '../types/order';

export const orderService = {
    getAll: async (
        page = 1,
        perPage = 10,
        sort = 'orderNumber',
        order: 'ASC' | 'DESC' = 'ASC',
        search = '',
        status?: OrderStatus | ''
    ): Promise<Page<OrderResponse>> => {
        const res = await api.get<Page<OrderResponse>>('/orders', {
            params: {
                page,
                perPage,
                sort,
                order,
                search: search.trim() || undefined,
                statuses: status || undefined,
            },
        });
        return res.data;
    },

    getByNumber: async (orderNumber: string): Promise<OrderResponse> => {
        const res = await api.get<OrderResponse>(`/orders/${orderNumber}`);
        return res.data;
    },

    create: async (data: OrderRequest): Promise<OrderResponse> => {
        const res = await api.post<OrderResponse>('/orders', data);
        return res.data;
    },

    update: async (orderNumber: string, data: OrderRequest): Promise<OrderResponse> => {
        const res = await api.put<OrderResponse>(`/orders/${orderNumber}`, data);
        return res.data;
    },

    startProcessing: async (orderNumber: string): Promise<OrderResponse> => {
        const res = await api.patch<OrderResponse>(`/orders/${orderNumber}/start`);
        return res.data;
    },

    complete: async (orderNumber: string): Promise<OrderResponse> => {
        const res = await api.patch<OrderResponse>(`/orders/${orderNumber}/complete`);
        return res.data;
    },

    completeInbound: async (orderNumber: string): Promise<OrderResponse> => {
        const res = await api.post<OrderResponse>(`/orders/${orderNumber}/complete-inbound`);
        return res.data;
    },

    cancel: async (orderNumber: string): Promise<OrderResponse> => {
        const res = await api.patch<OrderResponse>(`/orders/${orderNumber}/cancel`);
        return res.data;
    },

    // --- Позиции заказа ---
    getItems: async (
        orderNumber: string,
        page = 1,
        perPage = 100
    ): Promise<Page<OrderItemResponse>> => {
        const res = await api.get<Page<OrderItemResponse>>(`/orders/${orderNumber}/items`, {
            params: { page, perPage, sort: 'id', order: 'ASC' },
        });
        return res.data;
    },

    getItemById: async (orderNumber: string, id: number): Promise<OrderItemResponse> => {
        const res = await api.get<OrderItemResponse>(`/orders/${orderNumber}/items/${id}`);
        return res.data;
    },

    addItem: async (orderNumber: string, data: OrderItemRequest): Promise<OrderItemResponse> => {
        const res = await api.post<OrderItemResponse>(`/orders/${orderNumber}/items`, data);
        return res.data;
    },

    updateItem: async (
        orderNumber: string,
        id: number,
        data: OrderItemRequest
    ): Promise<OrderItemResponse> => {
        const res = await api.put<OrderItemResponse>(`/orders/${orderNumber}/items/${id}`, data);
        return res.data;
    },

    deleteItem: async (orderNumber: string, id: number): Promise<void> => {
        await api.delete(`/orders/${orderNumber}/items/${id}`);
    },
};
