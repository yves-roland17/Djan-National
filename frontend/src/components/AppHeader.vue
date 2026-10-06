<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { Menu, Search, ShoppingBag, X } from 'lucide-vue-next'
import { useCartStore } from '@/stores/cart'
import { useCatalogStore } from '@/stores/catalog'

const route = useRoute()
const router = useRouter()
const cart = useCartStore()
const catalog = useCatalogStore()

const menuOpen = ref(false)
const searchOpen = ref(false)
const query = ref('')
const searchInput = ref<HTMLInputElement | null>(null)

const navCategories = computed(() => catalog.categories.slice(0, 4))

async function toggleSearch() {
  searchOpen.value = !searchOpen.value
  if (searchOpen.value) {
    await nextTick()
    searchInput.value?.focus()
  }
}

function submitSearch() {
  const q = query.value.trim()
  searchOpen.value = false
  router.push({ name: 'catalog', query: q ? { q } : {} })
}

watch(() => route.fullPath, () => {
  menuOpen.value = false
})
</script>

<template>
  <header class="glass-nav fixed z-50 w-full" style="padding-top: env(safe-area-inset-top)">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="flex h-20 items-center justify-between">
        <div class="flex items-center gap-4">
          <button
            class="md:hidden"
            :aria-expanded="menuOpen"
            aria-label="Menu"
            @click="menuOpen = !menuOpen"
          >
            <component :is="menuOpen ? X : Menu" :size="26" />
          </button>
          <RouterLink to="/" class="font-serif text-2xl font-bold leading-tight" aria-label="Djan National, accueil">
            djan<br /><span class="text-lg font-normal">national</span>
          </RouterLink>
        </div>

        <nav class="hidden space-x-8 text-sm font-medium uppercase tracking-widest md:flex" aria-label="Principal">
          <RouterLink
            v-for="c in navCategories"
            :key="c.id"
            :to="{ name: 'catalog', query: { categorie: String(c.id) } }"
            class="transition hover:text-gray-500"
          >
            {{ c.name }}
          </RouterLink>
          <RouterLink :to="{ name: 'catalog' }" class="transition hover:text-gray-500">Tout voir</RouterLink>
        </nav>

        <div class="flex items-center space-x-6">
          <button class="transition hover:text-gray-500" aria-label="Rechercher" @click="toggleSearch">
            <Search :size="22" />
          </button>
          <RouterLink to="/panier" class="relative transition hover:text-gray-500" aria-label="Panier">
            <ShoppingBag :size="22" />
            <span
              v-if="cart.count > 0"
              class="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-black text-xs text-white"
            >
              {{ cart.count }}
            </span>
          </RouterLink>
        </div>
      </div>
    </div>

    <form v-if="searchOpen" class="border-t border-white/50 px-4 py-3" role="search" @submit.prevent="submitSearch">
      <div class="mx-auto max-w-3xl">
        <input
          ref="searchInput"
          v-model="query"
          type="search"
          placeholder="Rechercher un produit..."
          class="glass-input w-full rounded-full px-5 py-3"
        />
      </div>
    </form>

    <nav v-if="menuOpen" class="glass-nav absolute inset-x-0 top-full md:hidden" aria-label="Menu mobile">
      <ul class="space-y-1 px-4 py-4 text-sm font-medium uppercase tracking-widest">
        <li v-for="c in navCategories" :key="c.id">
          <RouterLink :to="{ name: 'catalog', query: { categorie: String(c.id) } }" class="block py-3">{{ c.name }}</RouterLink>
        </li>
        <li><RouterLink :to="{ name: 'catalog', query: { tri: 'nouveautes' } }" class="block py-3">Nouveautés</RouterLink></li>
        <li><RouterLink :to="{ name: 'catalog' }" class="block py-3">Tout le catalogue</RouterLink></li>
      </ul>
    </nav>
  </header>
</template>
