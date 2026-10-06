<script setup lang="ts">
import { Minus, Plus } from 'lucide-vue-next'

const props = withDefaults(defineProps<{ modelValue: number; min?: number; max?: number; small?: boolean }>(), {
  min: 1,
  max: 99,
  small: false,
})
const emit = defineEmits<{ 'update:modelValue': [value: number] }>()

const set = (v: number) => emit('update:modelValue', Math.max(props.min, Math.min(props.max, v)))
</script>

<template>
  <div class="glass-input inline-flex items-center rounded-full" :class="small ? 'px-2 py-1' : 'px-4 py-2'">
    <button
      type="button"
      class="flex items-center justify-center disabled:opacity-30"
      :class="small ? 'h-6 w-6' : 'h-8 w-8'"
      :disabled="modelValue <= min"
      aria-label="Diminuer la quantité"
      @click="set(modelValue - 1)"
    >
      <Minus :size="small ? 14 : 18" />
    </button>
    <span class="text-center font-medium" :class="small ? 'w-8 text-sm' : 'w-12'" aria-live="polite">{{ modelValue }}</span>
    <button
      type="button"
      class="flex items-center justify-center disabled:opacity-30"
      :class="small ? 'h-6 w-6' : 'h-8 w-8'"
      :disabled="modelValue >= max"
      aria-label="Augmenter la quantité"
      @click="set(modelValue + 1)"
    >
      <Plus :size="small ? 14 : 18" />
    </button>
  </div>
</template>
