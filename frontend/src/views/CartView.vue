<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { ShoppingBasket } from 'lucide-vue-next'
import CartItemRow from '@/components/CartItemRow.vue'
import OrderSummary from '@/components/OrderSummary.vue'
import StepIndicator from '@/components/StepIndicator.vue'
import { useCartStore } from '@/stores/cart'
import { useCatalogStore } from '@/stores/catalog'

const cart = useCartStore()
const catalog = useCatalogStore()
// Recale prix et stocks du panier sur les données les plus récentes.
onMounted(() => catalog.load(true))
</script>

<template>
  <div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
    <div class="mb-8 flex items-center justify-between">
      <h1 class="font-serif text-3xl font-bold">Votre panier</h1>
      <span class="text-gray-500">{{ cart.count }} article(s)</span>
    </div>

    <div v-if="cart.items.length === 0" class="glass-panel rounded-2xl p-12 text-center">
      <ShoppingBasket :size="56" class="mx-auto mb-4 text-gray-300" />
      <p class="mb-6 text-lg text-gray-500">Votre panier est vide.</p>
      <RouterLink :to="{ name: 'catalog' }" class="btn-primary">Continuer mes achats</RouterLink>
    </div>

    <template v-else>
      <StepIndicator :current="1" />
      <div class="grid gap-8 md:grid-cols-3">
        <div class="space-y-4 md:col-span-2">
          <CartItemRow v-for="item in cart.items" :key="item.productId" :item="item" />
        </div>

        <aside class="glass-panel h-fit rounded-2xl p-6">
          <h2 class="mb-4 font-serif text-xl font-bold">Résumé</h2>
          <OrderSummary :subtotal="cart.subtotal" class="mb-6" />
          <p v-if="cart.hasUnavailable" class="mb-3 text-xs text-red-600">Retirez les produits épuisés pour continuer.</p>
          <RouterLink
            :to="{ name: 'checkout' }"
            class="btn-primary w-full"
            :class="cart.hasUnavailable ? 'pointer-events-none opacity-50' : ''"
            :aria-disabled="cart.hasUnavailable"
          >
            Passer la commande
          </RouterLink>
        </aside>
      </div>
    </template>
  </div>
</template>
