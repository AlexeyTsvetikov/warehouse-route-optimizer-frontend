import { api } from '../api/axiosInstance';
import type { WarehouseTaskResponse } from '../types/task';

export interface RouteResponse {
    fifoOrder: WarehouseTaskResponse[];
    tspOrder: WarehouseTaskResponse[];
    fifoDistance: number;
    tspDistance: number;
}

export const routingService = {
    getMyRoute: async (startX = 0.0, startY = 0.0): Promise<RouteResponse> => {
        const res = await api.get<RouteResponse>('/routing/my-route', {
            params: { startX, startY },
        });
        return res.data;
    },
};
