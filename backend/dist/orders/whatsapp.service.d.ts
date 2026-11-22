type WhatsappOrder = {
    id: string;
    total: {
        toNumber(): number;
    } | number | string;
    deliveryDetails: string | null;
    comment: string | null;
    customer: {
        fullName: string;
        phone: string;
        address: string | null;
    };
    items: Array<{
        quantity: number;
        unitPrice: {
            toNumber(): number;
        } | number | string;
        product: {
            name: string;
        };
    }>;
};
export declare class WhatsappService {
    generateOrderLink(order: WhatsappOrder): string;
    private getBusinessPhone;
    private formatOrderMessage;
}
export {};
