import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import { useCartStore } from '@/stores/cart'
import { useCheckoutStore } from '@/stores/checkout'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0, behavior: 'smooth' }),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: 'Accueil' } },
    { path: '/catalogue', name: 'catalog', component: () => import('@/views/CatalogView.vue'), meta: { title: 'Catalogue' } },
    { path: '/produit/:id', name: 'product', component: () => import('@/views/ProductView.vue'), props: true, meta: { title: 'Produit' } },
    { path: '/panier', name: 'cart', component: () => import('@/views/CartView.vue'), meta: { title: 'Votre panier' } },
    { path: '/commande', name: 'checkout', component: () => import('@/views/CheckoutView.vue'), meta: { title: 'Vos informations', needsCart: true } },
    { path: '/commande/recapitulatif', name: 'summary', component: () => import('@/views/SummaryView.vue'), meta: { title: 'Récapitulatif', needsCart: true, needsCustomer: true } },
    { path: '/commande/confirmee', name: 'confirmed', component: () => import('@/views/ConfirmationView.vue'), meta: { title: 'Commande enregistrée' } },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue'), meta: { title: 'Page introuvable' } },
  ],
})

router.beforeEach((to) => {
  if (to.meta.needsCart && useCartStore().items.length === 0) return { name: 'cart' }
  if (to.meta.needsCustomer && !useCheckoutStore().isValid) return { name: 'checkout' }
  if (to.name === 'confirmed' && !useCheckoutStore().lastOrder) return { name: 'home' }
})

router.afterEach((to) => {
  document.title = `${to.meta.title ?? 'Boutique'} | Djan National`
})

export default router
