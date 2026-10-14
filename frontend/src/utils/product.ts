import type { Product } from '@/types'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'
const DEFAULT_ASSETS_URL = /^https?:\/\//i.test(API_URL) ? new URL(API_URL).origin : ''
const ASSETS_URL = (
  import.meta.env.VITE_ASSETS_URL?.trim() || DEFAULT_ASSETS_URL
).replace(/\/+$/, '')
export const PLACEHOLDER_IMAGE = '/placeholder.svg'

export function resolveAsset(url: string): string {
  return /^(https?:|data:|blob:)/.test(url) ? url : `${ASSETS_URL}/${url.replace(/^\//, '')}`
}

export const hasPromo = (p: Pick<Product, 'price' | 'discountPrice'>): boolean =>
  p.discountPrice != null && p.discountPrice > 0 && p.discountPrice < p.price

export const effectivePrice = (p: Pick<Product, 'price' | 'discountPrice'>): number =>
  hasPromo(p) ? (p.discountPrice as number) : p.price

/** Images triées : l'image principale d'abord. */
export function imageUrls(p: Product): string[] {
  const imgs = [...(p.images ?? [])].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary))
  return imgs.map((i) => resolveAsset(i.url))
}

export const primaryImage = (p: Product): string | null => imageUrls(p)[0] ?? null
