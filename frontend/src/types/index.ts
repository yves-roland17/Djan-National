export type Id = string | number

export interface Category {
  id: Id
  name: string
  description?: string | null
}

export interface ProductImage {
  id: Id
  url: string
  isPrimary: boolean
}

export interface Product {
  id: Id
  name: string
  description: string
  price: number
  discountPrice?: number | null
  stock: number
  categoryId?: Id | null
  category?: Category | null
  images?: ProductImage[]
  createdAt?: string
  updatedAt?: string
}

/** Ligne du panier : instantané du produit au moment de l'ajout (le serveur revérifie prix et stock). */
export interface CartItem {
  productId: Id
  name: string
  image: string | null
  unitPrice: number
  regularPrice: number
  stock: number
  quantity: number
}

export interface CustomerInfo {
  fullName: string
  phone: string
  deliveryLocation: string
  deliveryDetails: string
  comment: string
}

export interface OrderItem {
  productId?: Id
  productName: string
  quantity: number
  unitPrice: number
  subtotal: number
}

/** Réponse de POST /orders. Seule `reference` est indispensable ; le reste est utilisé s'il est renvoyé. */
export interface Order {
  id?: Id
  reference: string
  subtotal?: number
  deliveryFee?: number | null
  total?: number
  status?: string
  items?: OrderItem[]
  whatsappUrl?: string
  whatsappMessage?: string
}

export interface CreateOrderPayload {
  customer: {
    fullName: string
    phone: string
    deliveryLocation: string
    deliveryDetails?: string
  }
  comment?: string
  items: { productId: Id; quantity: number }[]
}

/** Commande confirmée, conservée pour la page de confirmation. */
export interface PlacedOrder {
  reference: string
  customer: CustomerInfo
  items: CartItem[]
  subtotal: number
  deliveryFee: number | null
  total: number
  whatsappUrl: string
}
