<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { X } from 'lucide-vue-next'
import QuantityStepper from '@/components/QuantityStepper.vue'
import type { CartItem } from '@/types'
import { useCartStore } from '@/stores/cart'
import { formatPrice } from '@/utils/format'
import { PLACEHOLDER_IMAGE } from '@/utils/product'

defineProps<{ item: CartItem }>()
const cart = useCartStore()
</script>

<template>
  <div class="glass-panel flex gap-4 rounded-xl p-4">
    <img :src="item.image ?? PLACEHOLDER_IMAGE" :alt="item.name" class="h-24 w-24 rounded-lg object-cover" />
    <div class="flex flex-1 flex-col justify-between gap-2">
      <div>
        <RouterLink :to="{ name: 'product', params: { id: String(item.productId) } }" class="font-serif text-lg font-bold">
          {{ item.name }}
        </RouterLink>
        <p class="text-sm text-gray-600">{{ formatPrice(item.unitPrice) }} l'unité</p>
        <p v-if="item.size || item.color" class="text-xs text-gray-600">
          <span v-if="item.size">Taille : {{ item.size }}</span><span v-if="item.size && item.color"> · </span><span v-if="item.color">Couleur : {{ item.color }}</span>
        </p>
        <p v-if="item.stock <= 0" class="text-xs font-medium text-red-600">Produit épuisé. Retirez-le pour commander.</p>
        <p v-else-if="item.quantity >= item.stock" class="text-xs text-gray-500">Stock maximum atteint</p>
      </div>
      <QuantityStepper
        v-if="item.stock > 0"
        small
        :model-value="item.quantity"
        :max="item.stock"
        @update:model-value="cart.setQuantity(item.productId, $event, item.size, item.color)"
      />
    </div>
    <div class="flex flex-col items-end justify-between">
      <button class="text-gray-400 transition hover:text-red-500" :aria-label="`Retirer ${item.name}`" @click="cart.remove(item.productId, item.size, item.color)">
        <X :size="20" />
      </button>
      <span class="font-bold">{{ formatPrice(item.unitPrice * item.quantity) }}</span>
    </div>
  </div>
</template>
