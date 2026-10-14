<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import OfflineBanner from '@/components/OfflineBanner.vue'
import ToastHost from '@/components/ToastHost.vue'
import { useCatalogStore } from '@/stores/catalog'

const catalog = useCatalogStore()
onMounted(() => catalog.load())
</script>

<template>
  <AppHeader />
  <main class="min-h-screen pb-20 pt-24">
    <OfflineBanner />
    <RouterView v-slot="{ Component, route }">
      <Transition name="page" mode="out-in">
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
  </main>
  <AppFooter />
  <ToastHost />
</template>
