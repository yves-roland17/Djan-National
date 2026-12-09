<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ArrowLeft, Check } from 'lucide-vue-next'
import PriceTag from '@/components/PriceTag.vue'
import QuantityStepper from '@/components/QuantityStepper.vue'
import type { Product } from '@/types'
import { useCartStore } from '@/stores/cart'
import { useCatalogStore } from '@/stores/catalog'
import { useToast } from '@/composables/useToast'
import { isNotFound } from '@/services/http'
import { imageUrls, PLACEHOLDER_IMAGE } from '@/utils/product'

const props = defineProps<{ id: string }>()
const router = useRouter()
const cart = useCartStore()
const catalog = useCatalogStore()
const { push } = useToast()

const product = ref<Product | null>(catalog.getProduct(props.id) ?? null)
const loading = ref(!product.value)
const failure = ref<'notfound' | 'network' | null>(null)
const quantity = ref(1)
const selected = ref(0)
const selectedSize = ref('')
const selectedColor = ref('')
const sizes = ['M', 'L', 'XL', 'XXL', 'XXXL']
const colors = ['Blanc', 'Noir', 'Rose', 'Gris', 'Rouge']

onMounted(async () => {
  try {
    product.value = await catalog.fetchOne(props.id)
  } catch (e) {
    if (!product.value) failure.value = isNotFound(e) ? 'notfound' : 'network'
  } finally {
    loading.value = false
  }
})

const images = computed(() => {
  const list = product.value ? imageUrls(product.value) : []
  return list.length ? list : [PLACEHOLDER_IMAGE]
})
const outOfStock = computed(() => (product.value?.stock ?? 0) <= 0)

function addToCart() {
  if (!product.value) return
  if (!selectedSize.value || !selectedColor.value) {
    push('Veuillez choisir une taille et une couleur avant d’ajouter le produit au panier.', 'error')
    return
  }
  const result = cart.add(product.value, quantity.value, {
    size: selectedSize.value || null,
    color: selectedColor.value || null,
  })
  if (result === 'unavailable') return push('Ce produit est épuisé.', 'error')
  if (result === 'capped') push('Quantité limitée au stock disponible.', 'info')
  router.push({ name: 'cart' })
}
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <RouterLink :to="{ name: 'catalog' }" class="mb-6 inline-flex items-center gap-2 text-sm transition hover:text-gray-500">
      <ArrowLeft :size="16" /> Retour au catalogue
    </RouterLink>

    <div v-if="loading" class="glass-panel h-[32rem] animate-pulse rounded-3xl" aria-busy="true"></div>

    <div v-else-if="failure" class="glass-panel rounded-2xl p-12 text-center">
      <p class="mb-4 text-lg text-gray-600">
        {{ failure === 'notfound' ? "Ce produit n'existe plus ou n'est plus disponible." : 'Impossible de charger ce produit. Vérifiez votre connexion.' }}
      </p>
      <RouterLink :to="{ name: 'catalog' }" class="btn-primary">Voir le catalogue</RouterLink>
    </div>

    <div v-else-if="product" class="glass-panel overflow-hidden rounded-3xl p-4 md:p-8">
      <div class="grid items-start gap-8 md:grid-cols-2 lg:gap-12">
        <div>
          <div class="overflow-hidden rounded-2xl shadow-xl">
            <img :src="images[selected]" :alt="product.name" class="max-h-[600px] w-full object-cover" />
          </div>
          <div v-if="images.length > 1" class="mt-4 flex gap-3 overflow-x-auto pb-1">
            <button
              v-for="(src, i) in images"
              :key="src"
              class="h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition"
              :class="i === selected ? 'border-black' : 'border-transparent opacity-70'"
              :aria-label="`Voir l'image ${i + 1}`"
              @click="selected = i"
            >
              <img :src="src" alt="" class="h-full w-full object-cover" />
            </button>
          </div>
        </div>

        <div class="flex flex-col justify-center">
          <p v-if="catalog.categoryName(product)" class="mb-2 text-xs uppercase tracking-widest text-gray-500">
            {{ catalog.categoryName(product) }}
          </p>
          <h1 class="mb-4 font-serif text-3xl font-bold md:text-5xl">{{ product.name }}</h1>
          <PriceTag :product="product" large class="mb-6" />
          <p class="mb-8 whitespace-pre-line leading-relaxed text-gray-600">{{ product.description }}</p>

          <div class="mb-8 grid gap-4 sm:grid-cols-2">
            <label class="text-sm font-medium">
              Taille
              <select v-model="selectedSize" class="glass-input mt-2 w-full rounded-xl px-4 py-3">
                <option value="">Sans préférence</option>
                <option v-for="size in sizes" :key="size" :value="size">{{ size }}</option>
              </select>
            </label>
            <label class="text-sm font-medium">
              Couleur
              <select v-model="selectedColor" class="glass-input mt-2 w-full rounded-xl px-4 py-3">
                <option value="">Sans préférence</option>
                <option v-for="color in colors" :key="color" :value="color">{{ color }}</option>
              </select>
            </label>
          </div>

          <div class="mb-8 flex flex-wrap items-center gap-6">
            <QuantityStepper v-if="!outOfStock" v-model="quantity" :max="product.stock" />
            <p v-if="outOfStock" class="text-sm font-medium text-red-600">Épuisé</p>
            <p v-else class="flex items-center gap-1 text-sm text-green-700">
              <Check :size="16" />
              {{ product.stock <= 5 ? `Plus que ${product.stock} en stock` : `En stock (${product.stock})` }}
            </p>
          </div>

          <button
            class="w-full rounded-full bg-black py-4 text-sm font-bold uppercase tracking-widest text-white shadow-lg transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="outOfStock"
            @click="addToCart"
          >
            {{ outOfStock ? 'Indisponible' : 'Ajouter au panier' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
