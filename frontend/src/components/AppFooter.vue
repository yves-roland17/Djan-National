<script setup lang="ts">
import { Download, MessageCircle } from 'lucide-vue-next'
import { usePwaInstall } from '@/composables/usePwaInstall'
import { shopWhatsappLink } from '@/utils/whatsapp'

const { canInstall, install } = usePwaInstall()
</script>

<template>
  <footer class="glass-nav mt-10">
    <div class="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
      <div>
        <p class="font-serif text-xl font-bold">djan national</p>
        <p class="text-sm text-gray-600">Artisanat &amp; élégance. Commandez sans compte, finalisez sur WhatsApp.</p>
      </div>
      <div class="flex flex-wrap gap-3">
        <a
          :href="shopWhatsappLink()"
          target="_blank"
          rel="noopener"
          class="inline-flex items-center gap-2 rounded-full bg-whatsapp px-5 py-2.5 text-sm font-medium text-white transition hover:bg-whatsapp-dark"
        >
          <MessageCircle :size="18" /> Nous écrire sur WhatsApp
        </a>
        <button
          v-if="canInstall"
          class="glass-panel inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
          @click="install"
        >
          <Download :size="18" /> Installer l'application
        </button>
      </div>
    </div>
  </footer>
</template>
