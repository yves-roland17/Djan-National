import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { Category, Product } from '@/types'
import { fetchCategories, fetchProduct, fetchProducts } from '@/services/catalog'
import { useCartStore } from '@/stores/cart'

const STALE_AFTER_MS = 60_000

export const useCatalogStore = defineStore('catalog', () => {
  const products = ref<Product[]>([])
  const categories = ref<Category[]>([])
  const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const loadedAt = ref(0)

  /** Charge tout le catalogue une fois ; filtres et tri se font côté client (fonctionne aussi hors ligne). */
  async function load(force = false) {
    if (status.value === 'loading') return
    if (!force && loadedAt.value && Date.now() - loadedAt.value < STALE_AFTER_MS) return
    status.value = 'loading'
    try {
      const [p, c] = await Promise.all([fetchProducts(), fetchCategories()])
      products.value = p
      categories.value = c
      loadedAt.value = Date.now()
      status.value = 'ready'
      useCartStore().sync(p)
    } catch {
      // On garde les données déjà affichées si on en a ; l'erreur ne bloque que l'écran vide.
      status.value = 'error'
    }
  }

  const getProduct = (id: string | number) => products.value.find((p) => String(p.id) === String(id))

  const categoryName = (p: Product): string =>
    p.category?.name ?? categories.value.find((c) => String(c.id) === String(p.categoryId))?.name ?? ''

  /** Récupère un produit à jour (stock, prix) et met à jour la liste si il y figure. */
  async function fetchOne(id: string | number): Promise<Product> {
    const fresh = await fetchProduct(id)
    const idx = products.value.findIndex((p) => String(p.id) === String(id))
    if (idx >= 0) products.value[idx] = fresh
    return fresh
  }

  return { products, categories, status, load, getProduct, categoryName, fetchOne }
})
