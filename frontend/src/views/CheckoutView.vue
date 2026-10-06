<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import StepIndicator from '@/components/StepIndicator.vue'
import { useCheckoutStore, validateCustomer } from '@/stores/checkout'
import { useCartStore } from '@/stores/cart'
import { formatPrice } from '@/utils/format'

const router = useRouter()
const checkout = useCheckoutStore()
const cart = useCartStore()
const customer = checkout.customer

const submitted = ref(false)
const touched = reactive({ fullName: false, phone: false, deliveryLocation: false })
const errors = computed(() => validateCustomer(customer))
const show = (k: keyof typeof touched) => (submitted.value || touched[k]) && errors.value[k]

function next() {
  submitted.value = true
  if (Object.keys(errors.value).length === 0) router.push({ name: 'summary' })
}
</script>

<template>
  <div class="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
    <RouterLink :to="{ name: 'cart' }" class="mb-6 inline-flex items-center gap-2 text-sm transition hover:text-gray-500">
      <ArrowLeft :size="16" /> Retour au panier
    </RouterLink>
    <h1 class="mb-6 text-center font-serif text-3xl font-bold">Détails de livraison</h1>
    <StepIndicator :current="2" />

    <form class="glass-panel space-y-6 rounded-3xl p-6 md:p-10" novalidate @submit.prevent="next">
      <div>
        <label for="fullName" class="field-label">Nom et prénom *</label>
        <input
          id="fullName" v-model="customer.fullName" type="text" autocomplete="name" placeholder="Ex : Jean Dupont"
          class="glass-input w-full rounded-xl px-4 py-3 placeholder-gray-400"
          :aria-invalid="!!show('fullName')" @blur="touched.fullName = true"
        />
        <p v-if="show('fullName')" class="field-error">{{ errors.fullName }}</p>
      </div>

      <div>
        <label for="phone" class="field-label">Numéro de téléphone *</label>
        <input
          id="phone" v-model="customer.phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="Ex : +225 0123456789"
          class="glass-input w-full rounded-xl px-4 py-3 placeholder-gray-400"
          :aria-invalid="!!show('phone')" @blur="touched.phone = true"
        />
        <p v-if="show('phone')" class="field-error">{{ errors.phone }}</p>
      </div>

      <div>
        <label for="location" class="field-label">Lieu de livraison (ville / quartier) *</label>
        <input
          id="location" v-model="customer.deliveryLocation" type="text" autocomplete="address-level2" placeholder="Ex : Abidjan, Cocody"
          class="glass-input w-full rounded-xl px-4 py-3 placeholder-gray-400"
          :aria-invalid="!!show('deliveryLocation')" @blur="touched.deliveryLocation = true"
        />
        <p v-if="show('deliveryLocation')" class="field-error">{{ errors.deliveryLocation }}</p>
      </div>

      <div>
        <label for="details" class="field-label">Précisions sur le lieu (facultatif)</label>
        <input
          id="details" v-model="customer.deliveryDetails" type="text" placeholder="Ex : près de la pharmacie..."
          class="glass-input w-full rounded-xl px-4 py-3 placeholder-gray-400"
        />
      </div>

      <div>
        <label for="comment" class="field-label">Commentaire (facultatif)</label>
        <textarea
          id="comment" v-model="customer.comment" rows="2" placeholder="Instructions particulières..."
          class="glass-input w-full rounded-xl px-4 py-3 placeholder-gray-400"
        ></textarea>
      </div>

      <div class="flex items-center justify-between border-t border-gray-300 pt-6">
        <div>
          <p class="text-sm text-gray-600">{{ cart.count }} article(s)</p>
          <p class="text-lg font-bold">{{ formatPrice(cart.subtotal) }}</p>
        </div>
        <button type="submit" class="btn-primary">Voir le récapitulatif</button>
      </div>
    </form>
  </div>
</template>
