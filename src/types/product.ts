export interface ProductRequest {
    sku: string;
    name: string;
    description: string | null;
    weight: number | null;
    width: number | null;
    height: number | null;
    depth: number | null;
    categoryName: string;
}

export interface ProductResponse {
    id: number;
    sku: string;
    name: string;
    description: string | null;
    weight: number | null;
    width: number | null;
    height: number | null;
    depth: number | null;
    volume: number | null;
    categoryName: string;
}

export interface StockResponse {
    id: number;
    productSku: string;
    locationCode: string;
    quantity: number;
    reservedQuantity: number;
    availableQuantity: number;
    inboundDate: string | null;
    updatedAt: string | null;
}
