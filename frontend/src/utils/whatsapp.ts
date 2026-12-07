import { formatPrice } from '@/utils/format'
import type { CartItem, CustomerInfo } from '@/types'

export const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER ?? '').replace(/\D/g, '')

// Intl insère des espaces insécables fines : on les remplace pour un message propre.
const money = (n: number) => formatPrice(n).replace(/[\u202f\u00a0]/g, ' ')

export const whatsappLink = (text: string): string =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`

export const shopWhatsappLink = (): string => whatsappLink('Bonjour Djan National, ')

interface MessageInput {
  reference: string
  customer: CustomerInfo
  items: CartItem[]
  subtotal: number
  deliveryFee: number | null
  total: number
}

/** Récapitulatif de commande, tel que défini au §6 du cahier des charges. */
export function buildOrderMessage(o: MessageInput): string {
  const lines: string[] = [
    '*NOUVELLE COMMANDE - Djan National*',
    `Référence : *${o.reference}*`,
    '---------------------------',
    '*CLIENT*',
    `Nom : ${o.customer.fullName}`,
    `Téléphone : ${o.customer.phone}`,
    `Lieu de livraison : ${o.customer.deliveryLocation}`,
  ]
  if (o.customer.deliveryDetails) lines.push(`Précisions : ${o.customer.deliveryDetails}`)
  if (o.customer.comment) lines.push(`Commentaire : ${o.customer.comment}`)
  lines.push('---------------------------', '*PRODUITS*')
  for (const i of o.items) {
    lines.push(`- ${i.quantity} x ${i.name} (${money(i.unitPrice)}) = ${money(i.unitPrice * i.quantity)}`)
    if (i.image) lines.push(`  Image : ${i.image}`)
  }
  lines.push(
    '---------------------------',
    `Sous-total : ${money(o.subtotal)}`,
    `Livraison : ${o.deliveryFee == null ? 'à définir' : money(o.deliveryFee)}`,
    `*TOTAL : ${money(o.total)}*`,
  )
  return lines.join('\n')
}
