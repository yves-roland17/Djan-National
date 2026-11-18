import { WhatsappService } from './whatsapp.service.js';

describe('WhatsappService', () => {
  const service = new WhatsappService();

  it('builds an encoded order link with customer and product details', () => {
    vi.stubEnv('WHATSAPP_BUSINESS_PHONE', '2250700000000');
    const order = {
      id: 'abcdef12-3456-7890-abcd-ef1234567890',
      total: '15000.00',
      customer: {
        fullName: 'Ada Lovelace',
        phone: '+2250102030405',
        address: 'Abidjan',
      },
      deliveryDetails: 'Près de la pharmacie',
      comment: 'Appeler à l’arrivée',
      items: [
        {
          product: { name: 'Sac' },
          quantity: 2,
          unitPrice: '7500.00',
        },
      ],
    };

    const link = service.generateOrderLink(order);
    const message = decodeURIComponent(link.split('?text=')[1]);

    expect(link).toMatch(/^https:\/\/wa\.me\/2250700000000\?text=/);
    expect(message).toContain('Nouvelle commande #ABCDEF12');
    expect(message).toContain('Client : Ada Lovelace');
    expect(message).toContain('Précisions : Près de la pharmacie');
    expect(message).toContain('Commentaire : Appeler à l’arrivée');
    expect(message).toContain('Sac x2');
    expect(message).toContain('Total :');
  });

  it('rejects an invalid business phone before returning a link', () => {
    vi.stubEnv('WHATSAPP_BUSINESS_PHONE', 'invalid');
    const order = {
      id: 'order-id',
      total: 0,
      deliveryDetails: null,
      comment: null,
      customer: { fullName: '', phone: '', address: null },
      items: [],
    };

    expect(() => service.generateOrderLink(order)).toThrow(
      'WHATSAPP_BUSINESS_PHONE doit contenir 8 à 15 chiffres sans séparateur',
    );
  });
});
