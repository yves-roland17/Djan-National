import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type { CartItem, Id, Product } from '@/types'
import { readStorage, writeStorage } from '@/utils/storage'
import { effectivePrice, primaryImage } from '@/utils/product'

const KEY = 'djan:cart'

export type AddResult = 'added' | 'capped' | 'unavailable'

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>(readStorage<CartItem[]>(KEY, []))

  const count = computed(() => items.value.reduce((n, i) => n + i.quantity, 0))
  const subtotal = computed(() => items.value.reduce((n, i) => n + i.unitPrice * i.quantity, 0))
  const hasUnavailable = computed(() => items.value.some((i) => i.stock <= 0))

  function add(product: Product, quantity = 1): AddResult {
    if (product.stock <= 0) return 'unavailable'
    const existing = items.value.find((i) => i.productId === product.id)
    const wanted = (existing?.quantity ?? 0) + quantity
    const next = Math.min(wanted, product.stock)

    if (existing) {
      existing.quantity = next
      existing.stock = product.stock
      existing.unitPrice = effectivePrice(product)
      existing.regularPrice = product.price
    } else {
      items.value.push({
        productId: product.id,
        name: product.name,
        image: primaryImage(product),
        unitPrice: effectivePrice(product),
        regularPrice: product.price,
        stock: product.stock,
        quantity: next,
      })
    }
    return next < wanted ? 'capped' : 'added'
  }

  function setQuantity(productId: Id, quantity: number) {
    const item = items.value.find((i) => i.productId === productId)
    if (!item) return
    item.quantity = Math.max(1, Math.min(quantity, Math.max(item.stock, 1)))
  }

  function remove(productId: Id) {
    items.value = items.value.filter((i) => i.productId !== productId)
  }

  function clear() {
    items.value = []
  }

  /** Recale prix, stock et quantités sur les données fraîches du catalogue. */
  function sync(products: Product[]) {
    for (const item of items.value) {
      const fresh = products.find((p) => p.id === item.productId)
      if (!fresh) continue
      item.unitPrice = effectivePrice(fresh)
      item.regularPrice = fresh.price
      item.stock = fresh.stock
      if (fresh.stock > 0 && item.quantity > fresh.stock) item.quantity = fresh.stock
    }
  }

  watch(items, (v) => writeStorage(KEY, v), { deep: true })

  return { items, count, subtotal, hasUnavailable, add, setQuantity, remove, clear, sync }
})
