<script setup lang="ts">
import { useToast } from '@/composables/useToast'

const { toasts, dismiss } = useToast()
</script>

<template>
  <div class="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4" aria-live="polite">
    <button
      v-for="t in toasts"
      :key="t.id"
      class="pointer-events-auto rounded-full px-5 py-3 text-sm font-medium text-white shadow-lg"
      :class="t.type === 'error' ? 'bg-red-600' : 'bg-black'"
      @click="dismiss(t.id)"
    >
      {{ t.message }}
    </button>
  </div>
</template>
