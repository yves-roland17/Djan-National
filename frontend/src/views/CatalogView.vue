<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter, type LocationQueryRaw } from 'vue-router'
import { Search } from 'lucide-vue-next'
import ProductCard from '@/components/ProductCard.vue'
import { useCatalogStore } from '@/stores/catalog'
import { normalizeText } from '@/utils/format'

const SORTS = [
  { value: 'nouveautes', label: 'Nouveautés' },
  { value: 'prix-asc', label: 'Prix croissant' },
  { value: 'prix-desc', label: 'Prix décroissant' },
]

const route = useRoute()
const router = useRouter()
const catalog = useCatalogStore()
onMounted(() => catalog.load())

const q = computed(() => String(route.query.q ?? ''))
const categoryId = computed(() => (route.query.categorie ? String(route.query.categorie) : ''))
const sort = computed(() => {
  const s = String(route.query.tri ?? '')
  return SORTS.some((o) => o.value === s) ? s : 'nouveautes'
})

function setQuery(patch: Record<string, string | undefined>) {
  const next: LocationQueryRaw = { ...route.query, ...patch }
  for (const k of Object.keys(next)) if (!next[k]) delete next[k]
  router.replace({ query: next })
}

// La recherche est appliquée à l'URL avec un léger délai pour ne pas saturer l'historique.
const search = ref(q.value)
let timer: number | undefined
function onSearchInput() {
  window.clearTimeout(timer)
  timer = window.setTimeout(() => setQuery({ q: search.value.trim() || undefined }), 250)
}
watch(q, (v) => {
  if (v !== search.value.trim()) search.value = v
})

const results = computed(() => {
  const term = normalizeText(q.value)
  const list = catalog.products.filter((p) => {
    const inCategory = !categoryId.value || String(p.categoryId ?? p.category?.id) === categoryId.value
    const matches = !term || normalizeText(`${p.name} ${p.description}`).includes(term)
    return inCategory && matches
  })
  const time = (d?: string) => Date.parse(d ?? '') || 0
  if (sort.value === 'prix-asc') return list.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price))
  if (sort.value === 'prix-desc') return list.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price))
  return list.sort((a, b) => time(b.createdAt) - time(a.createdAt))
})

const hasFilters = computed(() => !!(q.value || categoryId.value))
function reset() {
  search.value = ''
  router.replace({ query: {} })
}
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <h1 class="mb-6 font-serif text-3xl font-bold">Catalogue</h1>

    <div class="mb-8 space-y-4">
      <div class="flex flex-col gap-3 sm:flex-row">
        <div class="relative flex-1">
          <Search :size="18" class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            v-model="search"
            type="search"
            placeholder="Rechercher un produit..."
            aria-label="Rechercher un produit"
            class="glass-input w-full rounded-full py-3 pl-11 pr-4"
            @input="onSearchInput"
          />
        </div>
        <select
          :value="sort"
          aria-label="Trier par"
          class="glass-input rounded-full px-4 py-3 text-sm"
          @change="setQuery({ tri: ($event.target as HTMLSelectElement).value === 'nouveautes' ? undefined : ($event.target as HTMLSelectElement).value })"
        >
          <option v-for="o in SORTS" :key="o.value" :value="o.value">{{ o.label }}</option>
        </select>
      </div>

      <div v-if="catalog.categories.length" class="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Catégories">
        <button
          class="shrink-0 rounded-full px-4 py-2 text-sm font-medium transition"
          :class="!categoryId ? 'bg-black text-white' : 'glass-panel'"
          @click="setQuery({ categorie: undefined })"
        >Tous</button>
        <button
          v-for="c in catalog.categories"
          :key="c.id"
          class="shrink-0 rounded-full px-4 py-2 text-sm font-medium transition"
          :class="categoryId === String(c.id) ? 'bg-black text-white' : 'glass-panel'"
          @click="setQuery({ categorie: String(c.id) })"
        >{{ c.name }}</button>
      </div>
    </div>

    <div v-if="catalog.status === 'loading' && !catalog.products.length" class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      <div v-for="n in 6" :key="n" class="glass-panel h-[28rem] animate-pulse rounded-2xl"></div>
    </div>

    <div v-else-if="catalog.status === 'error' && !catalog.products.length" class="glass-panel rounded-2xl p-12 text-center">
      <p class="mb-4">Impossible de charger le catalogue. Vérifiez votre connexion.</p>
      <button class="btn-primary" @click="catalog.load(true)">Réessayer</button>
    </div>

    <template v-else>
      <p class="mb-4 text-sm text-gray-600" aria-live="polite">{{ results.length }} produit(s)</p>
      <div v-if="results.length" class="catalog-grid grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <ProductCard v-for="p in results" :key="p.id" :product="p" />
      </div>
      <div v-else class="glass-panel rounded-2xl p-12 text-center">
        <p class="mb-4 text-lg text-gray-600">Aucun produit ne correspond à votre recherche.</p>
        <button v-if="hasFilters" class="btn-primary" @click="reset">Réinitialiser les filtres</button>
      </div>
    </template>
  </div>
</template>
