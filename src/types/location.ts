export type LocationType = 'RECEIVING' | 'BULK' | 'PICKING' | 'DISPATCH';

export const LOCATION_TYPE_LABELS: Record<LocationType, string> = {
    RECEIVING: 'Зона приёмки (RECEIVING)',
    BULK: 'Хранение паллет / Резерв (BULK)',
    PICKING: 'Штучный отбор / Активная зона (PICKING)',
    DISPATCH: 'Зона отгрузки (DISPATCH)',
};

export interface LocationRequest {
    code: string;
    type: LocationType;
    width: number | null;
    height: number | null;
    depth: number | null;
    maxWeight: number | null;
    coordX: number | null;
    coordY: number | null;
    description: string;
}

export interface LocationResponse {
    id: number;
    code: string;
    type: LocationType;
    width: number | null;
    height: number | null;
    depth: number | null;
    volume: number | null;
    maxWeight: number | null;
    coordX: number | null;
    coordY: number | null;
    description: string | null;
    isActive: boolean;
}