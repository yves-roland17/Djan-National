<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { CheckCircle2, MessageCircle } from 'lucide-vue-next'
import OrderSummary from '@/components/OrderSummary.vue'
import { useCheckoutStore } from '@/stores/checkout'

const order = useCheckoutStore().lastOrder
</script>

<template>
  <div v-if="order" class="mx-auto max-w-xl px-4 sm:px-6 lg:px-8">
    <div class="glass-panel rounded-3xl p-8 text-center">
      <CheckCircle2 :size="56" class="mx-auto mb-4 text-green-600" />
      <h1 class="mb-2 font-serif text-3xl font-bold">Commande enregistrée</h1>
      <p class="mb-1 text-gray-600">Référence</p>
      <p class="mb-6 text-xl font-bold tracking-wide">{{ order.reference }}</p>
      <p class="mb-6 text-sm text-gray-600">
        Envoyez le message WhatsApp pour que le vendeur confirme votre commande.
        Si WhatsApp ne s'est pas ouvert, utilisez le bouton ci-dessous.
      </p>

      <div class="mb-6 rounded-xl bg-white/30 p-4 text-left">
        <ul class="mb-4 space-y-1 text-sm text-gray-700">
          <li v-for="i in order.items" :key="i.productId">{{ i.quantity }} x {{ i.name }}</li>
        </ul>
        <OrderSummary :subtotal="order.subtotal" :delivery-fee="order.deliveryFee" />
      </div>

      <a :href="order.whatsappUrl" class="btn-whatsapp mb-4" target="_blank" rel="noopener">
        <MessageCircle :size="24" /> Ouvrir WhatsApp
      </a>
      <RouterLink :to="{ name: 'catalog' }" class="text-sm underline underline-offset-4">Continuer mes achats</RouterLink>
    </div>
  </div>
</template>
