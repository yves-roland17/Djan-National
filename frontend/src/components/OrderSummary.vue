<script setup lang="ts">
import { computed } from 'vue'
import { formatPrice } from '@/utils/format'

const props = defineProps<{ subtotal: number; deliveryFee?: number | null }>()
const fee = computed(() => props.deliveryFee ?? null)
const total = computed(() => props.subtotal + (fee.value ?? 0))
</script>

<template>
  <div>
    <div class="mb-4 space-y-3 border-b border-gray-300 pb-4 text-sm">
      <div class="flex justify-between">
        <span class="text-gray-600">Sous-total</span>
        <span>{{ formatPrice(subtotal) }}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-gray-600">Livraison</span>
        <span>{{ fee === null ? 'À définir' : fee === 0 ? 'Offerte' : formatPrice(fee) }}</span>
      </div>
    </div>
    <div class="flex items-center justify-between text-lg font-bold">
      <span>{{ fee === null ? 'Total estimé' : 'Total' }}</span>
      <span>{{ formatPrice(total) }}</span>
    </div>
  </div>
</template>
