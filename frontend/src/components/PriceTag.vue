<script setup lang="ts">
import { computed } from 'vue'
import type { Product } from '@/types'
import { formatPrice } from '@/utils/format'
import { effectivePrice, hasPromo } from '@/utils/product'

const props = defineProps<{ product: Pick<Product, 'price' | 'discountPrice'>; large?: boolean }>()
const promo = computed(() => hasPromo(props.product))
</script>

<template>
  <p class="flex flex-wrap items-baseline gap-x-2" :class="large ? 'text-2xl' : ''">
    <span class="font-medium text-gray-900">{{ formatPrice(effectivePrice(product)) }}</span>
    <span v-if="promo" class="text-sm text-gray-500 line-through">{{ formatPrice(product.price) }}</span>
  </p>
</template>
