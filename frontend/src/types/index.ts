export type Id = string | number

export interface Category {
  id: Id
  name: string
  description?: string | null
}

export interface ProductImage {
  id: Id
  url: string
  position?: number
  isPrimary?: boolean
}

export interface Product {
  id: Id
  name: string
  description: string | null
  price: number
  discountPrice?: number | null
  stock: number
  isActive?: boolean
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
  size?: string | null
  color?: string | null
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
  productId: Id
  productName: string
  quantity: number
  unitPrice: number
  subtotal: number
}

/** Commande retournée par l'API NestJS. */
export interface ApiOrder {
  id: Id
  total: number | string
  status: string
  createdAt: string
  deliveryDetails: string | null
  comment: string | null
  customer: {
    fullName: string
    phone: string
    address: string | null
  }
  items: {
    quantity: number
    unitPrice: number | string
    product: { id: Id; name: string }
  }[]
}

/** Réponse brute de POST /orders. */
export interface CreateOrderResponse {
  order: ApiOrder
  whatsappLink: string
}

/** Réponse de POST /orders normalisée pour l'interface. */
export interface Order {
  id: Id
  reference: string
  subtotal: number
  deliveryFee: number | null
  total: number
  status: string
  items: OrderItem[]
  whatsappUrl: string
}

export interface CreateOrderPayload {
  fullName: string
  phone: string
  address: string
  deliveryDetails?: string
  comment?: string
  items: { productId: Id; quantity: number; size?: string | null; color?: string | null }[]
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
