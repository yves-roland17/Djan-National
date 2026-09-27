import { Order } from './order.entity.js';
export declare class WhatsappService {
    generateOrderLink(order: Order): string;
    private getBusinessPhone;
    private formatOrderMessage;
}
