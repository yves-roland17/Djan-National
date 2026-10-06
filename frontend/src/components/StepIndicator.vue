<script setup lang="ts">
defineProps<{ current: 1 | 2 | 3 }>()
const steps = ['Panier', 'Informations', 'Récapitulatif']
</script>

<template>
  <ol class="mb-8 flex items-center justify-center gap-2 text-sm sm:gap-4" aria-label="Étapes de la commande">
    <li
      v-for="(label, i) in steps"
      :key="label"
      class="flex items-center gap-2"
      :class="i + 1 === current ? 'font-bold text-gray-900' : 'text-gray-500'"
      :aria-current="i + 1 === current ? 'step' : undefined"
    >
      <span
        class="flex h-6 w-6 items-center justify-center rounded-full text-xs"
        :class="i + 1 <= current ? 'bg-black text-white' : 'bg-white/60'"
      >{{ i + 1 }}</span>
      <span class="hidden sm:inline">{{ label }}</span>
    </li>
  </ol>
</template>
