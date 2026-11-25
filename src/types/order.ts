export type OrderType = 'INBOUND' | 'OUTBOUND';
export type OrderStatus = 'NEW' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';

export const ORDER_TYPE_LABELS: Record<OrderType, string> = {
    INBOUND: 'Поставка',
    OUTBOUND: 'Отгрузка',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
    NEW: 'Новый',
    PROCESSING: 'В работе',
    COMPLETED: 'Завершён',
    CANCELLED: 'Отменён',
};

export const ALL_ORDER_STATUSES: OrderStatus[] = [
    'NEW',
    'PROCESSING',
    'COMPLETED',
    'CANCELLED',
];

export interface OrderRequest {
    type: OrderType;
    customerName: string | null;
    destinationRegion: string;
    priority: number | null;
    plannedDeparture: string;
}

export interface OrderResponse {
    id: number;
    orderNumber: string;
    type: OrderType;
    customerName: string | null;
    destinationRegion: string;
    priority: number | null;
    plannedDeparture: string;
    status: OrderStatus;
    createdAt: string;
    completedAt: string | null;
}

export interface OrderItemRequest {
    productSku: string;
    quantity: number;
}

export interface OrderItemResponse {
    id: number;
    orderNumber: string;
    productSku: string;
    productName: string;
    quantity: number;
    collectedQuantity: number;
    isFullyCollected: boolean;
}
