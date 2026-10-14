<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { Plus } from 'lucide-vue-next'
import PriceTag from '@/components/PriceTag.vue'
import type { Product } from '@/types'
import { useCartStore } from '@/stores/cart'
import { useCatalogStore } from '@/stores/catalog'
import { useToast } from '@/composables/useToast'
import { hasPromo, PLACEHOLDER_IMAGE, primaryImage } from '@/utils/product'

const props = defineProps<{ product: Product }>()
const cart = useCartStore()
const catalog = useCatalogStore()
const { push } = useToast()

function add() {
  const result = cart.add(props.product)
  if (result === 'unavailable') push('Ce produit est épuisé.', 'error')
  else if (result === 'capped') push('Quantité limitée au stock disponible.', 'info')
  else push('Produit ajouté au panier.')
}
</script>

<template>
  <article class="product-card glass-panel group overflow-hidden rounded-2xl">
    <div class="relative h-80 overflow-hidden">
      <RouterLink :to="{ name: 'product', params: { id: String(product.id) } }" tabindex="-1" aria-hidden="true">
        <img
          :src="primaryImage(product) ?? PLACEHOLDER_IMAGE"
          :alt="product.name"
          loading="lazy"
          class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </RouterLink>
      <span
        v-if="product.stock <= 0"
        class="absolute left-4 top-4 rounded-full bg-black px-3 py-1 text-xs font-medium text-white"
      >Épuisé</span>
      <span
        v-else-if="hasPromo(product)"
        class="absolute left-4 top-4 rounded-full bg-red-600 px-3 py-1 text-xs font-medium text-white"
      >Promo</span>
      <button
        class="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 shadow-lg backdrop-blur transition hover:bg-black hover:text-white disabled:opacity-40 disabled:hover:bg-white/80 disabled:hover:text-inherit"
        :disabled="product.stock <= 0"
        :aria-label="`Ajouter ${product.name} au panier`"
        @click="add"
      >
        <Plus :size="20" />
      </button>
    </div>
    <RouterLink :to="{ name: 'product', params: { id: String(product.id) } }" class="block p-5">
      <p class="mb-1 text-xs uppercase tracking-widest text-gray-500">{{ catalog.categoryName(product) }}</p>
      <h3 class="mb-2 font-serif text-lg font-bold">{{ product.name }}</h3>
      <PriceTag :product="product" />
    </RouterLink>
  </article>
</template>
