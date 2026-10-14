export declare class CreateOrderItemDto {
    productId: string;
    quantity: number;
}
export declare class CreateOrderDto {
    fullName: string;
    phone: string;
    address?: string;
    deliveryDetails?: string;
    comment?: string;
    items: CreateOrderItemDto[];
}
