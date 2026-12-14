import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import { useCartStore } from '@/stores/cart'
import { useCheckoutStore } from '@/stores/checkout'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0, behavior: 'smooth' }),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: 'Accueil', description: "Découvrez Djan National, une boutique en ligne d'artisanat et d'élégance." } },
    { path: '/catalogue', name: 'catalog', component: () => import('@/views/CatalogView.vue'), meta: { title: 'Catalogue', description: 'Explorez le catalogue Djan National et trouvez votre prochain produit coup de cœur.' } },
    { path: '/produit/:id', name: 'product', component: () => import('@/views/ProductView.vue'), props: true, meta: { title: 'Produit', description: 'Découvrez ce produit Djan National et commandez-le facilement.' } },
    { path: '/panier', name: 'cart', component: () => import('@/views/CartView.vue'), meta: { title: 'Votre panier', noIndex: true } },
    { path: '/commande', name: 'checkout', component: () => import('@/views/CheckoutView.vue'), meta: { title: 'Vos informations', needsCart: true, noIndex: true } },
    { path: '/commande/recapitulatif', name: 'summary', component: () => import('@/views/SummaryView.vue'), meta: { title: 'Récapitulatif', needsCart: true, needsCustomer: true, noIndex: true } },
    { path: '/commande/confirmee', name: 'confirmed', component: () => import('@/views/ConfirmationView.vue'), meta: { title: 'Commande enregistrée', noIndex: true } },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue'), meta: { title: 'Page introuvable', noIndex: true } },
  ],
})

router.beforeEach((to) => {
  if (to.meta.needsCart && useCartStore().items.length === 0) return { name: 'cart' }
  if (to.meta.needsCustomer && !useCheckoutStore().isValid) return { name: 'checkout' }
  if (to.name === 'confirmed' && !useCheckoutStore().lastOrder) return { name: 'home' }
})

router.afterEach((to) => {
  const title = to.name === 'home' ? 'Djan National | Artisanat & Élégance' : `${to.meta.title ?? 'Boutique'} | Djan National`
  const description = String(to.meta.description ?? "Découvrez les produits Djan National et commandez facilement en ligne.")
  const canonical = `https://djan-national.vercel.app${to.path}`
  document.title = title

  const setMeta = (selector: string, attribute: string, content: string) => {
    const element = document.head.querySelector<HTMLMetaElement>(selector)
    if (element) element.setAttribute(attribute, content)
  }
  const canonicalLink = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  canonicalLink?.setAttribute('href', canonical)
  setMeta('meta[name="description"]', 'content', description)
  setMeta('meta[name="robots"]', 'content', to.meta.noIndex ? 'noindex, nofollow' : 'index, follow')
  setMeta('meta[property="og:title"]', 'content', title)
  setMeta('meta[property="og:description"]', 'content', description)
  setMeta('meta[property="og:url"]', 'content', canonical)
  setMeta('meta[name="twitter:title"]', 'content', title)
  setMeta('meta[name="twitter:description"]', 'content', description)
})

export default router
