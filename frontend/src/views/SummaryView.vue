<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ArrowLeft, MessageCircle } from 'lucide-vue-next'
import OrderSummary from '@/components/OrderSummary.vue'
import StepIndicator from '@/components/StepIndicator.vue'
import { useOnline } from '@/composables/useOnline'
import { getErrorMessage } from '@/services/http'
import { createOrder } from '@/services/orders'
import { useCartStore } from '@/stores/cart'
import { useCheckoutStore } from '@/stores/checkout'
import type { PlacedOrder } from '@/types'
import { formatPrice } from '@/utils/format'
import { PLACEHOLDER_IMAGE } from '@/utils/product'

const router = useRouter()
const cart = useCartStore()
const checkout = useCheckoutStore()
const { online } = useOnline()

const submitting = ref(false)
const error = ref('')

async function confirm() {
  if (submitting.value || !online.value) return
  submitting.value = true
  error.value = ''
  const c = checkout.customer
  try {
    // 1. Le backend crée la commande (contrôle serveur des prix et du stock) et renvoie la référence.
    const order = await createOrder({
      fullName: c.fullName.trim(),
      phone: c.phone.trim(),
      address: c.deliveryLocation.trim(),
      deliveryDetails: c.deliveryDetails.trim() || undefined,
      comment: c.comment.trim() || undefined,
      items: cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity, size: i.size, color: i.color })),
    })

    const subtotal = order.subtotal
    const placedItems = order.items.map((orderItem) => {
      const cartItem = cart.items.find((item) => String(item.productId) === String(orderItem.productId))
      return {
        productId: orderItem.productId,
        name: orderItem.productName,
        image: cartItem?.image ?? null,
        unitPrice: orderItem.unitPrice,
        regularPrice: orderItem.unitPrice,
        stock: cartItem?.stock ?? orderItem.quantity,
        quantity: orderItem.quantity,
      }
    })
    const placed: PlacedOrder = {
      reference: order.reference,
      customer: { ...c },
      items: placedItems,
      subtotal,
      deliveryFee: order.deliveryFee,
      total: order.total,
      whatsappUrl: order.whatsappUrl,
    }

    checkout.setLastOrder(placed)
    cart.clear()
    await router.replace({ name: 'confirmed' })
    window.location.assign(placed.whatsappUrl)
  } catch (e) {
    error.value = getErrorMessage(e)
    submitting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
    <RouterLink :to="{ name: 'checkout' }" class="mb-6 inline-flex items-center gap-2 text-sm transition hover:text-gray-500">
      <ArrowLeft :size="16" /> Modifier mes informations
    </RouterLink>
    <h1 class="mb-6 text-center font-serif text-3xl font-bold">Récapitulatif</h1>
    <StepIndicator :current="3" />

    <div class="space-y-6">
      <section class="glass-panel rounded-2xl p-6">
        <div class="mb-3 flex items-center justify-between">
          <h2 class="font-serif text-xl font-bold">Livraison</h2>
          <RouterLink :to="{ name: 'checkout' }" class="text-sm underline underline-offset-4">Modifier</RouterLink>
        </div>
        <dl class="space-y-1 text-sm">
          <div class="flex gap-2"><dt class="w-24 shrink-0 text-gray-600">Nom</dt><dd>{{ checkout.customer.fullName }}</dd></div>
          <div class="flex gap-2"><dt class="w-24 shrink-0 text-gray-600">Téléphone</dt><dd>{{ checkout.customer.phone }}</dd></div>
          <div class="flex gap-2"><dt class="w-24 shrink-0 text-gray-600">Lieu</dt><dd>{{ checkout.customer.deliveryLocation }}</dd></div>
          <div v-if="checkout.customer.deliveryDetails" class="flex gap-2"><dt class="w-24 shrink-0 text-gray-600">Précisions</dt><dd>{{ checkout.customer.deliveryDetails }}</dd></div>
          <div v-if="checkout.customer.comment" class="flex gap-2"><dt class="w-24 shrink-0 text-gray-600">Commentaire</dt><dd>{{ checkout.customer.comment }}</dd></div>
        </dl>
      </section>

      <section class="glass-panel rounded-2xl p-6">
        <div class="mb-3 flex items-center justify-between">
          <h2 class="font-serif text-xl font-bold">Produits</h2>
          <RouterLink :to="{ name: 'cart' }" class="text-sm underline underline-offset-4">Modifier le panier</RouterLink>
        </div>
        <ul class="mb-6 divide-y divide-white/60">
          <li v-for="i in cart.items" :key="i.productId" class="flex items-center gap-4 py-3">
            <img :src="i.image ?? PLACEHOLDER_IMAGE" :alt="i.name" class="h-16 w-16 rounded-lg object-cover" />
            <div class="flex-1 text-sm">
              <p class="font-medium">{{ i.name }}</p>
              <p class="text-gray-600">{{ i.quantity }} x {{ formatPrice(i.unitPrice) }}</p>
            </div>
            <span class="text-sm font-bold">{{ formatPrice(i.unitPrice * i.quantity) }}</span>
          </li>
        </ul>
        <OrderSummary :subtotal="cart.subtotal" />
      </section>

      <div>
        <p class="mb-4 text-center text-xs text-gray-500">
          Aucun paiement n'est requis maintenant. Vous serez redirigé vers WhatsApp pour finaliser la commande avec notre équipe.
        </p>
        <p v-if="error" class="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700" role="alert">
          {{ error }}
          <RouterLink :to="{ name: 'cart' }" class="ml-1 font-medium underline">Vérifier mon panier</RouterLink>
        </p>
        <p v-if="!online" class="mb-4 text-center text-sm text-red-600" role="status">
          Connexion requise pour envoyer la commande.
        </p>
        <button class="btn-whatsapp" :disabled="submitting || !online" @click="confirm">
          <MessageCircle :size="24" />
          {{ submitting ? 'Envoi en cours...' : 'Confirmer la commande via WhatsApp' }}
        </button>
      </div>
    </div>
  </div>
</template>
