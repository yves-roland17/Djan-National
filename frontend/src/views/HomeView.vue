<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import ProductCard from '@/components/ProductCard.vue'
import { useCatalogStore } from '@/stores/catalog'
import { hasPromo } from '@/utils/product'

// Image de la maquette : à remplacer par une image de la boutique (ex. /hero.jpg dans public/).
const HERO_IMAGE =
  'https://images.unsplash.com/photo-1523381294911-8d3cead13475?auto=format&fit=crop&w=1600&q=80'

const catalog = useCatalogStore()

const newest = computed(() =>
  [...catalog.products]
    .sort((a, b) => (Date.parse(b.createdAt ?? '') || 0) - (Date.parse(a.createdAt ?? '') || 0))
    .slice(0, 4),
)
const promos = computed(() => catalog.products.filter(hasPromo).slice(0, 4))
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <section class="relative mb-12 h-[70vh] overflow-hidden rounded-3xl shadow-2xl">
      <img :src="HERO_IMAGE" alt="" class="absolute inset-0 h-full w-full object-cover" />
      <div class="absolute inset-0 bg-black/20"></div>
      <div class="glass-panel absolute inset-x-0 bottom-10 mx-auto w-[90%] rounded-2xl p-8 text-center md:w-[60%] lg:w-[40%]">
        <h1 class="mb-4 font-serif text-3xl font-bold text-gray-900 md:text-4xl">
          Authentic craftsmanship.<br />Modern elegance.
        </h1>
        <RouterLink :to="{ name: 'catalog' }" class="btn-primary uppercase tracking-wider">Découvrir la collection</RouterLink>
      </div>
    </section>

    <section v-if="catalog.categories.length" class="mb-12" aria-label="Catégories">
      <div class="grid grid-cols-2 gap-4 md:grid-cols-4">
        <RouterLink
          v-for="c in catalog.categories.slice(0, 3)"
          :key="c.id"
          :to="{ name: 'catalog', query: { categorie: String(c.id) } }"
          class="glass-panel rounded-xl p-6 text-center transition hover:shadow-lg"
        >
          <h3 class="font-serif text-lg font-bold">{{ c.name }}</h3>
        </RouterLink>
        <RouterLink
          :to="{ name: 'catalog', query: { tri: 'nouveautes' } }"
          class="glass-panel rounded-xl p-6 text-center transition hover:shadow-lg"
        >
          <h3 class="font-serif text-lg font-bold">Nouveautés</h3>
        </RouterLink>
      </div>
    </section>

    <section v-if="newest.length" class="mb-12">
      <div class="mb-6 flex items-end justify-between">
        <h2 class="font-serif text-3xl font-bold">Nouveautés</h2>
        <RouterLink :to="{ name: 'catalog' }" class="text-sm underline underline-offset-4">Tout le catalogue</RouterLink>
      </div>
      <div class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <ProductCard v-for="p in newest" :key="p.id" :product="p" />
      </div>
    </section>

    <section v-if="promos.length" class="mb-12">
      <h2 class="mb-6 font-serif text-3xl font-bold">En promotion</h2>
      <div class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <ProductCard v-for="p in promos" :key="p.id" :product="p" />
      </div>
    </section>

    <div v-if="catalog.status === 'loading' && !catalog.products.length" class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
      <div v-for="n in 4" :key="n" class="glass-panel h-96 animate-pulse rounded-2xl"></div>
    </div>
    <div v-else-if="catalog.status === 'error' && !catalog.products.length" class="glass-panel rounded-2xl p-10 text-center">
      <p class="mb-4">Impossible de charger le catalogue pour le moment.</p>
      <button class="btn-primary" @click="catalog.load(true)">Réessayer</button>
    </div>
  </div>
</template>
