<script setup lang="ts">
import { WifiOff } from 'lucide-vue-next'
import { useOnline } from '@/composables/useOnline'

const { online } = useOnline()
</script>

<template>
  <div v-if="!online" class="mx-auto mb-4 max-w-7xl px-4 sm:px-6 lg:px-8" role="status">
    <div class="glass-panel flex items-center gap-3 rounded-xl px-4 py-3 text-sm">
      <WifiOff :size="18" class="shrink-0" />
      Vous êtes hors ligne. Le catalogue déjà chargé reste consultable, mais la commande nécessite une connexion.
    </div>
  </div>
</template>
