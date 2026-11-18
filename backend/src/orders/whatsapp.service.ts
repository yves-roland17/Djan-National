import { Injectable, InternalServerErrorException } from '@nestjs/common';
type WhatsappOrder = {
  id: string;
  total: { toNumber(): number } | number | string;
  deliveryDetails: string | null;
  comment: string | null;
  customer: { fullName: string; phone: string; address: string | null };
  items: Array<{
    quantity: number;
    unitPrice: { toNumber(): number } | number | string;
    product: { name: string };
  }>;
};

@Injectable()
export class WhatsappService {
  generateOrderLink(order: WhatsappOrder): string {
    const message = this.formatOrderMessage(order);
    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${this.getBusinessPhone()}?text=${encodedMessage}`;
  }

  private getBusinessPhone(): string {
    const phone = process.env.WHATSAPP_BUSINESS_PHONE;
    if (!phone || !/^\d{8,15}$/.test(phone)) {
      throw new InternalServerErrorException(
        'WHATSAPP_BUSINESS_PHONE doit contenir 8 à 15 chiffres sans séparateur',
      );
    }
    return phone;
  }

  private formatOrderMessage(order: WhatsappOrder): string {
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
    if (order.comment) lines.push(`Commentaire : ${order.comment}`);

    lines.push('', 'Détail :');
    for (const item of order.items) {
      const lineTotal = Number(item.unitPrice) * item.quantity;
      lines.push(
        `- ${item.product.name} x${item.quantity} — ${lineTotal.toLocaleString('fr-FR')} FCFA`,
      );
    }

    lines.push(
      '',
      `Total : ${Number(order.total).toLocaleString('fr-FR')} FCFA`,
    );
    return lines.join('\n');
  }
}
