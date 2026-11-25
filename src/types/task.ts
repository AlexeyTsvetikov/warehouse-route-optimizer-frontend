export type WarehouseTaskType = 'PICKING' | 'MOVEMENT' | 'RECEIVING';
export type WarehouseTaskStatus =
    | 'CREATED'
    | 'ASSIGNED'
    | 'IN_PROGRESS'
    | 'COMPLETED'
    | 'CANCELLED';

export const ALL_TASK_TYPES: WarehouseTaskType[] = ['PICKING', 'MOVEMENT', 'RECEIVING'];

export const ALL_TASK_STATUSES: WarehouseTaskStatus[] = [
    'CREATED',
    'ASSIGNED',
    'IN_PROGRESS',
    'COMPLETED',
    'CANCELLED',
];

export const TASK_TYPE_LABELS: Record<WarehouseTaskType, string> = {
    PICKING: 'Отбор',
    MOVEMENT: 'Перемещение',
    RECEIVING: 'Приёмка',
};

export const TASK_STATUS_LABELS: Record<WarehouseTaskStatus, string> = {
    CREATED: 'Создана',
    ASSIGNED: 'Назначена',
    IN_PROGRESS: 'В работе',
    COMPLETED: 'Завершена',
    CANCELLED: 'Отменена',
};

export interface WarehouseTaskRequest {
    type: WarehouseTaskType;
    productSku: string;
    plannedQuantity: number;
    sourceLocationCode: string | null;
    targetLocationCode: string | null;
    assignedUsername: string | null;
    orderNumber: string | null;
    confirmedQuantity: number | null;
    skipReserve: boolean;
}

export interface WarehouseTaskResponse {
    id: number;
    taskNumber: string;
    type: WarehouseTaskType;
    status: WarehouseTaskStatus;
    assignedUsername: string | null;
    productSku: string;
    plannedQuantity: number;
    confirmedQuantity: number | null;
    sourceLocationCode: string | null;
    targetLocationCode: string | null;
    orderNumber: string | null;
    createdAt: string;
    updatedAt: string | null;
    completedAt: string | null;
}
