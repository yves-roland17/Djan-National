var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable, InternalServerErrorException } from '@nestjs/common';
let WhatsappService = class WhatsappService {
    generateOrderLink(order) {
        const message = this.formatOrderMessage(order);
        const encodedMessage = encodeURIComponent(message);
        return `https://wa.me/${this.getBusinessPhone()}?text=${encodedMessage}`;
    }
    getBusinessPhone() {
        const phone = process.env.WHATSAPP_BUSINESS_PHONE;
        if (!phone || !/^\d{8,15}$/.test(phone)) {
            throw new InternalServerErrorException('WHATSAPP_BUSINESS_PHONE doit contenir 8 à 15 chiffres sans séparateur');
        }
        return phone;
    }
    formatOrderMessage(order) {
        const lines = [
            `Nouvelle commande #${order.id.slice(0, 8).toUpperCase()}`,
            '',
            `Client : ${order.customer.fullName}`,
            `Téléphone : ${order.customer.phone}`,
        ];
        if (order.customer.address)
            lines.push(`Adresse : ${order.customer.address}`);
        if (order.deliveryDetails)
            lines.push(`Précisions : ${order.deliveryDetails}`);
        if (order.comment)
            lines.push(`Commentaire : ${order.comment}`);
        lines.push('', 'Détail :');
        for (const item of order.items) {
            const lineTotal = Number(item.unitPrice) * item.quantity;
            lines.push(`- ${item.product.name} x${item.quantity} — ${lineTotal.toLocaleString('fr-FR')} FCFA`);
        }
        lines.push('', `Total : ${Number(order.total).toLocaleString('fr-FR')} FCFA`);
        return lines.join('\n');
    }
};
WhatsappService = __decorate([
    Injectable()
], WhatsappService);
export { WhatsappService };
//# sourceMappingURL=whatsapp.service.js.map