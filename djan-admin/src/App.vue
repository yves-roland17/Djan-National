<template>
<div>

<!-- LOGIN -->
<div v-if="!auth" class="min-h-screen grid place-items-center p-4">
  <div class="glass rounded-3xl p-8 w-full max-w-sm">
    <h1 class="font-serif text-3xl font-bold text-center">djan</h1>
    <p class="text-center text-sm text-gray-600 mb-6">Espace administrateur</p>
    <input v-model="login.email" class="inp mb-3" type="email" placeholder="Email" @keyup.enter="doLogin">
    <input v-model="login.pass" class="inp mb-3" type="password" placeholder="Mot de passe" @keyup.enter="doLogin">
    <p v-if="login.err" class="text-red-600 text-sm mb-3">{{login.err}}</p>
    <button class="btn w-full" @click="doLogin">Se connecter</button>
  </div>
</div>

<!-- APP -->
<div v-else class="flex min-h-screen">
  <aside class="glass hidden md:flex flex-col w-60 p-4 fixed inset-y-0 left-0 z-30">
    <div class="font-serif text-2xl font-bold px-2 mb-6">djan <span class="text-xs font-sans font-normal text-gray-500">admin</span></div>
    <nav class="flex-1 space-y-1">
      <button v-for="n in nav" :key="n.k" @click="go(n.k)" class="w-full text-left px-3 py-2 rounded-xl text-sm flex justify-between items-center" :class="page===n.k?'bg-[#2c3e50] text-white':'hover:bg-white/60'">
        {{n.l}}<span v-if="n.k==='orders'&&newCount" class="bg-orange-500 text-white text-xs rounded-full px-2">{{newCount}}</span>
      </button>
    </nav>
    <button class="btn2 text-left" @click="logout">Déconnexion</button>
  </aside>

  <!-- MENU MOBILE -->
  <header class="mobile-header glass md:hidden fixed top-0 inset-x-0 z-40 flex items-center justify-between px-4">
    <div class="font-serif text-xl font-bold">djan <span class="text-xs font-sans font-normal text-gray-500">admin</span></div>
    <button
      class="menu-toggle"
      type="button"
      :aria-expanded="mobileMenu"
      aria-controls="mobile-navigation"
      aria-label="Ouvrir le menu"
      @click="mobileMenu = !mobileMenu"
    >
      <span></span><span></span><span></span>
    </button>
  </header>

  <div v-if="mobileMenu" class="mobile-menu-backdrop md:hidden fixed inset-0 z-40" @click="mobileMenu = false">
    <aside id="mobile-navigation" class="mobile-drawer glass h-full w-[min(82vw,18rem)] p-4" @click.stop>
      <div class="flex items-center justify-between px-2 mb-8">
        <div class="font-serif text-2xl font-bold">djan <span class="text-xs font-sans font-normal text-gray-500">admin</span></div>
        <button type="button" class="drawer-close" aria-label="Fermer le menu" @click="mobileMenu = false">×</button>
      </div>
      <nav class="space-y-1">
        <button v-for="n in nav" :key="n.k" type="button" @click="go(n.k)" class="w-full text-left px-3 py-2.5 rounded-xl text-sm flex justify-between items-center" :class="page===n.k?'bg-[#2c3e50] text-white':'hover:bg-white/60'">
          {{n.l}}<span v-if="n.k==='orders'&&newCount" class="bg-orange-500 text-white text-xs rounded-full px-2">{{newCount}}</span>
        </button>
      </nav>
      <button class="btn2 text-left mt-6 w-full" @click="logout">Déconnexion</button>
    </aside>
  </div>

  <main class="flex-1 md:ml-60 p-4 pt-20 md:p-8 pb-24 md:pb-8 min-w-0">
    <h2 class="font-serif text-3xl font-bold mb-6">{{nav.find(n=>n.k===page).l}}</h2>

    <!-- DASHBOARD -->
    <section v-if="page==='dashboard'">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div v-for="s in stats" :key="s.l" class="glass rounded-2xl p-4"><p class="text-xs text-gray-600">{{s.l}}</p><p class="text-2xl font-semibold mt-1">{{s.v}}</p></div>
      </div>
      <div class="glass rounded-2xl p-4 overflow-x-auto">
        <h3 class="font-semibold mb-2">Dernières commandes</h3>
        <table class="w-full text-sm"><tbody>
          <tr v-for="o in orders.slice(0,5)" :key="o.id" class="cursor-pointer" @click="openOrder(o)">
            <td class="font-medium">{{o.ref}}</td><td>{{o.name}}</td><td>{{fmt(o.total)}}</td><td><span :class="badge(o.status)" class="px-2 py-0.5 rounded-full text-xs">{{o.status}}</span></td></tr>
        </tbody></table>
      </div>
      <div v-if="lowStock.length" class="glass rounded-2xl p-4 mt-4">
        <h3 class="font-semibold mb-2">Stock faible</h3>
        <p v-for="p in lowStock" :key="p.id" class="text-sm">{{p.name}} — <b class="text-red-600">{{p.stock}}</b> restant(s)</p>
      </div>
    </section>

    <!-- PRODUITS -->
    <section v-if="page==='products'">
      <div class="flex flex-wrap gap-2 mb-4">
        <input v-model="q" class="inp flex-1 min-w-40" placeholder="Rechercher un produit...">
        <select v-model="fcat" class="inp w-auto"><option value="">Toutes catégories</option><option v-for="c in cats" :value="c.id">{{c.name}}</option></select>
        <button class="btn" @click="editProduct()">+ Produit</button>
      </div>
      <div class="glass rounded-2xl overflow-x-auto"><table class="w-full text-sm">
        <thead><tr><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Actif</th><th></th></tr></thead>
        <tbody>
          <tr v-for="p in filteredProducts" :key="p.id">
            <td><div class="flex items-center gap-3"><div class="w-10 h-10 rounded-lg bg-gradient-to-br from-sky-200 to-orange-200 grid place-items-center font-serif overflow-hidden"><img v-if="p.images[0]" :src="p.images[0].url" class="w-full h-full object-cover" alt=""><span v-else>{{p.name[0]}}</span></div>{{p.name}}</div></td>
            <td>{{catName(p.categoryId)}}</td>
            <td><span v-if="p.discountPrice"><b>{{fmt(p.discountPrice)}}</b> <s class="text-gray-400">{{fmt(p.price)}}</s></span><span v-else>{{fmt(p.price)}}</span></td>
            <td :class="p.stock<=5?'text-red-600 font-semibold':''">{{p.stock}}</td>
            <td><input type="checkbox" :checked="p.active" @change="toggleProduct(p,$event.target.checked)"></td>
            <td class="whitespace-nowrap text-right"><button class="btn2 mr-1" @click="editProduct(p)">Modifier</button><button class="btn2 text-red-600" @click="delProduct(p)">Suppr.</button></td>
          </tr>
          <tr v-if="!filteredProducts.length"><td colspan="6" class="text-center text-gray-500 py-6">Aucun produit</td></tr>
        </tbody></table></div>
    </section>

    <!-- CATEGORIES -->
    <section v-if="page==='categories'">
      <div class="flex justify-end mb-4"><button class="btn" @click="editCat()">+ Catégorie</button></div>
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div v-for="c in cats" :key="c.id" class="glass rounded-2xl p-4">
          <div class="flex justify-between"><h3 class="font-semibold">{{c.name}}</h3><label class="text-xs flex items-center gap-1"><input type="checkbox" :checked="c.active" @change="toggleCat(c,$event.target.checked)"> active</label></div>
          <p v-if="c.slug" class="text-sm text-gray-600 my-1">{{c.slug}}</p>
          <p class="text-xs text-gray-500 mb-3">{{products.filter(p=>p.categoryId===c.id).length}} produit(s) :
            {{products.filter(p=>p.categoryId===c.id).map(p=>p.name).join(', ')||'—'}}</p>
          <button class="btn2 mr-1" @click="editCat(c)">Modifier</button><button class="btn2 text-red-600" @click="delCat(c)">Supprimer</button>
        </div>
      </div>
    </section>

    <!-- STOCKS -->
    <section v-if="page==='stock'">
      <p class="text-sm text-gray-600 mb-3">Ajustez les quantités disponibles. Une commande ne peut pas dépasser le stock.</p>
      <div class="glass rounded-2xl overflow-x-auto"><table class="w-full text-sm">
        <thead><tr><th>Produit</th><th>Stock</th><th>Ajuster</th></tr></thead>
        <tbody><tr v-for="p in products" :key="p.id">
          <td>{{p.name}}</td>
          <td><span :class="p.stock===0?'text-red-600':p.stock<=5?'text-orange-600':''" class="font-semibold">{{p.stock}}</span> <span v-if="p.stock===0" class="text-xs text-red-600">rupture</span></td>
          <td class="whitespace-nowrap"><button class="btn2" @click="adj(p,-1)">−</button>
            <input type="number" min="0" :value="p.stock" @change="setStock(p,+$event.target.value)" class="inp !w-20 mx-1 text-center">
            <button class="btn2" @click="adj(p,1)">+</button> <button class="btn2" @click="adj(p,10)">+10</button></td>
        </tr></tbody></table></div>
    </section>

    <!-- COMMANDES -->
    <section v-if="page==='orders'">
      <div class="flex flex-wrap gap-2 mb-4">
        <input v-model="oq" class="inp flex-1 min-w-40" placeholder="Référence, client, téléphone...">
        <select v-model="ost" class="inp w-auto"><option value="">Tous statuts</option><option v-for="s in statuses">{{s}}</option></select>
      </div>
      <div class="glass rounded-2xl overflow-x-auto"><table class="w-full text-sm">
        <thead><tr><th>Réf.</th><th>Client</th><th>Livraison</th><th>Total</th><th>Date</th><th>Statut</th><th></th></tr></thead>
        <tbody>
          <tr v-for="o in filteredOrders" :key="o.id" class="cursor-pointer hover:bg-white/40" @click="openOrder(o)">
            <td class="font-medium">{{o.ref}}</td><td>{{o.name}}<br><span class="text-xs text-gray-500">{{o.phone}}</span></td><td>{{o.place}}</td><td>{{fmt(o.total)}}</td><td>{{o.date}}</td>
            <td><span :class="badge(o.status)" class="px-2 py-0.5 rounded-full text-xs">{{o.status}}</span></td>
            <td class="text-right"><button class="btn2 text-red-600" @click.stop="delOrder(o)">Supprimer</button></td></tr>
          <tr v-if="!filteredOrders.length"><td colspan="7" class="text-center text-gray-500 py-6">Aucune commande</td></tr>
        </tbody></table></div>
    </section>
  </main>

</div>

<!-- MODALE -->
<div v-if="modal" class="fixed inset-0 z-50 bg-black/30 flex md:items-center justify-center p-3 overflow-y-auto" @click.self="modal=null">
  <div class="glass !bg-white/85 rounded-3xl p-6 w-full max-w-lg my-auto">
    <!-- Produit -->
    <template v-if="modal==='product'">
      <h3 class="font-serif text-xl font-bold mb-4">{{form.id?'Modifier':'Nouveau'}} produit</h3>
      <div class="space-y-3">
        <input v-model="form.name" class="inp" placeholder="Nom *">
        <textarea v-model="form.description" class="inp" rows="3" placeholder="Description"></textarea>
        <div class="grid grid-cols-3 gap-2">
          <input v-model.number="form.price" type="number" min="0" class="inp" placeholder="Prix *">
          <input v-model.number="form.discountPrice" type="number" min="0" class="inp" placeholder="Prix promo">
          <input v-model.number="form.stock" type="number" min="0" class="inp" placeholder="Stock">
        </div>
        <select v-model="form.categoryId" class="inp"><option :value="null" disabled>Catégorie *</option><option v-for="c in cats" :value="c.id">{{c.name}}</option></select>
        <div>
          <p class="text-xs text-gray-600 mb-1">Images — la première est l'image principale</p>
          <div v-for="im in form.images" :key="im.id" class="flex gap-2 mb-2 items-center">
            <img :src="im.url" class="w-10 h-10 rounded-lg object-cover" alt="">
            <span class="inp truncate flex-1 text-xs">{{im.url.split('/').pop()}}</span>
            <button class="btn2 text-red-600" @click="delImage(im)">×</button>
          </div>
          <div v-for="(f,i) in form.files" :key="'n'+i" class="flex gap-2 mb-2 items-center">
            <span class="inp truncate flex-1 text-xs">{{f.name}} (nouveau)</span>
            <button class="btn2 text-red-600" @click="form.files.splice(i,1)">×</button>
          </div>
          <label class="btn2 inline-block cursor-pointer">+ Image<input type="file" accept="image/*" multiple class="hidden" @change="pickFiles"></label>
        </div>
        <label class="text-sm flex items-center gap-2"><input type="checkbox" v-model="form.active"> Produit actif (visible en boutique)</label>
      </div>
    </template>
    <!-- Catégorie -->
    <template v-if="modal==='cat'">
      <h3 class="font-serif text-xl font-bold mb-4">{{form.id?'Modifier':'Nouvelle'}} catégorie</h3>
      <input v-model="form.name" class="inp mb-3" placeholder="Nom *">
      <input v-model="form.slug" class="inp" placeholder="Identifiant URL (facultatif)">
    </template>
    <p v-if="err" class="text-red-600 text-sm mt-3">{{err}}</p>
    <div v-if="modal!=='order'" class="flex justify-end gap-2 mt-5"><button class="btn2" @click="modal=null">Annuler</button><button class="btn" :disabled="saving" @click="save">Enregistrer</button></div>

    <!-- Commande -->
    <template v-if="modal==='order'">
      <div class="flex justify-between items-start mb-3"><h3 class="font-serif text-xl font-bold">{{cur.ref}}</h3><button @click="modal=null" class="text-2xl leading-none">×</button></div>
      <div class="text-sm space-y-1 mb-3">
        <p><b>{{cur.name}}</b> — {{cur.phone}}</p>
        <p>Livraison : {{cur.place}}<span v-if="cur.details"> ({{cur.details}})</span></p>
        <p v-if="cur.comment" class="italic text-gray-600">« {{cur.comment}} »</p>
      </div>
      <table class="w-full text-sm mb-3"><tbody>
        <tr v-for="it in cur.items"><td class="!px-0">{{it.name}} × {{it.qty}}<span v-if="it.size || it.color" class="block text-xs text-gray-500"><span v-if="it.size">Taille : {{it.size}}</span><span v-if="it.size && it.color"> · </span><span v-if="it.color">Couleur : {{it.color}}</span></span></td><td class="!px-0 text-right">{{fmt(it.qty*it.price)}}</td></tr>
        <tr><td class="!px-0 text-gray-500">Frais de livraison</td><td class="!px-0 text-right">{{fmt(cur.fee)}}</td></tr>
        <tr class="font-semibold"><td class="!px-0">Total</td><td class="!px-0 text-right">{{fmt(cur.total)}}</td></tr>
      </tbody></table>
      <label class="text-xs text-gray-600">Statut</label>
      <select class="inp mb-3" :value="cur.status" @change="setStatus(cur,$event.target.value)"><option v-for="s in statuses">{{s}}</option></select>
      <div class="flex flex-wrap gap-2">
        <a :href="'https://wa.me/'+cur.phone.replace(/\D/g,'')" target="_blank" rel="noopener" class="btn2 inline-block">Contacter sur WhatsApp</a>
        <button class="btn2 text-red-600" @click="delOrder(cur)">Supprimer</button>
      </div>
    </template>
  </div>
</div>

<div v-if="msg" class="fixed top-4 right-4 z-[60] bg-[#2c3e50] text-white text-sm px-4 py-2 rounded-xl shadow-lg">{{msg}}</div>
</div>
</template>

<script lang="ts">
// @ts-nocheck
import { ref, reactive, computed } from 'vue'
export default {
  setup() {
  /* ---------- API ---------- */
  const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '');
  const R = {
    login: '/auth/login',
    categories: '/categories',
    products: '/products',
    adminProducts: '/products/admin/all',
    orders: '/orders',
    dashboard: '/orders/stats/dashboard',
  };
  const token = ref(localStorage.getItem('token') || '');
  const auth = computed(() => !!token.value);

  const logout = () => { token.value = ''; localStorage.removeItem('token'); };

  function errorMessage(payload) {
    if (typeof payload === 'string') return payload;
    if (Array.isArray(payload)) return payload.map(errorMessage).filter(Boolean).join(', ');
    if (!payload || typeof payload !== 'object') return '';
    if ('message' in payload) {
      const message = errorMessage(payload.message);
      if (message) return message;
    }
    if ('constraints' in payload) {
      const constraints = errorMessage(Object.values(payload.constraints));
      if (constraints) return constraints;
    }
    if (typeof payload.error === 'string') return payload.error;
    return '';
  }

  async function api(path, method = 'GET', body) {
    const isForm = body instanceof FormData;
    const res = await fetch(BASE + path, {
      method,
      headers: {
        ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...(token.value ? { Authorization: 'Bearer ' + token.value } : {}),
      },
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
    if (res.status === 401 && path !== R.login) { logout(); throw new Error('Session expirée, reconnectez-vous.'); }
    if (!res.ok) {
      const responseBody = await res.text();
      let payload = responseBody;
      try { payload = JSON.parse(responseBody); } catch { /* Réponse non JSON : utiliser le texte brut. */ }
      throw new Error(errorMessage(payload) || `Erreur serveur (${res.status})`);
    }
    return res.status === 204 ? null : res.json().catch(() => null);
  }

  /* ---------- Mappers API -> UI ---------- */
  const ST_API2UI = { pending: 'Nouvelle', confirmed: 'Confirmée', delivered: 'Livrée', cancelled: 'Annulée' };
  const ST_UI2API = Object.fromEntries(Object.entries(ST_API2UI).map(([k, v]) => [v, k]));
  const mapCat = c => ({ id: c.id, name: c.name, slug: c.slug || '', active: c.isActive });
  const mapProduct = p => ({
    id: p.id, name: p.name, description: p.description || '',
    price: Number(p.price), discountPrice: null, stock: p.stock,
    categoryId: p.category?.id ?? p.categoryId, active: p.isActive,
    images: (p.images || []).map(i => ({ id: i.id, url: /^https?:\/\//i.test(i.url) ? i.url : BASE + i.url })),
  });
  const mapOrder = o => ({
    id: o.id, ref: '#' + String(o.id).slice(0, 8).toUpperCase(),
    name: o.customer?.fullName, phone: o.customer?.phone || '', place: o.customer?.address || '—',
    details: '', comment: '',
    items: (o.items || []).map(i => ({ name: i.product?.name, qty: i.quantity, size: i.size, color: i.color, price: Number(i.unitPrice) })),
    fee: 0, total: Number(o.total),
    status: ST_API2UI[o.status], date: new Date(o.createdAt).toLocaleDateString('fr-FR'),
  });

  /* ---------- State ---------- */
  const nav = [{k:'dashboard',l:'Tableau de bord',s:'Accueil'},{k:'products',l:'Produits',s:'Produits'},{k:'categories',l:'Catégories',s:'Catég.'},{k:'stock',l:'Stocks',s:'Stocks'},{k:'orders',l:'Commandes',s:'Cmd'}];
  const login = reactive({ email: '', pass: '', err: '' }), page = ref('dashboard'), mobileMenu = ref(false);
  const statuses = ['Nouvelle', 'Confirmée', 'Livrée', 'Annulée'];
  const cats = ref([]), products = ref([]), orders = ref([]);
  const dash = ref({ totalOrders: 0, pendingOrders: 0, totalRevenue: 0 });
  const q=ref(''),fcat=ref(''),oq=ref(''),ost=ref(''),modal=ref(null),form=ref({}),cur=ref({}),err=ref(''),msg=ref(''),saving=ref(false);
  const fmt=n=>new Intl.NumberFormat('fr-FR').format(Number(n)||0)+' FCFA';
  const catName=id=>(cats.value.find(c=>c.id===id)||{}).name||'—';
  const toast=t=>{msg.value=t;setTimeout(()=>msg.value='',2000)};
  const badge=s=>({'Nouvelle':'bg-orange-200 text-orange-800','Confirmée':'bg-sky-200 text-sky-800','Livrée':'bg-green-200 text-green-800','Annulée':'bg-red-200 text-red-800'}[s]);
  const go=k=>{page.value=k;location.hash=k;mobileMenu.value=false};

  /* ---------- Chargement ---------- */
  const loadCats = async () => { cats.value = (await api(R.categories)).map(mapCat); };
  const loadProducts = async () => { products.value = (await api(R.adminProducts)).map(mapProduct); };
  const loadOrders = async () => {
    orders.value = (await api(R.orders)).map(mapOrder);
    dash.value = await api(R.dashboard);
  };
  const loadAll = async () => {
    try { await Promise.all([loadCats(), loadProducts(), loadOrders()]); }
    catch (e) { toast(e.message); }
  };

  /* ---------- Auth ---------- */
  const doLogin = async () => {
    try {
      const r = await api(R.login, 'POST', { email: login.email, password: login.pass });
      token.value = r.accessToken;
      localStorage.setItem('token', r.accessToken);
      login.err = ''; login.pass = '';
      loadAll();
    } catch (e) { login.err = e.message || 'Identifiants incorrects.'; }
  };

  /* ---------- Computed ---------- */
  const filteredProducts=computed(()=>products.value.filter(p=>p.name.toLowerCase().includes(q.value.toLowerCase())&&(!fcat.value||p.categoryId===fcat.value)));
  const filteredOrders=computed(()=>{const s=oq.value.toLowerCase();return orders.value.filter(o=>(!ost.value||o.status===ost.value)&&(o.ref+o.name+o.phone).toLowerCase().includes(s))});
  const newCount=computed(()=>orders.value.filter(o=>o.status==='Nouvelle').length);
  const lowStock=computed(()=>products.value.filter(p=>p.stock<=5));
  const stats=computed(()=>[{l:'Commandes',v:dash.value.totalOrders},{l:'Nouvelles',v:dash.value.pendingOrders},{l:'Chiffre d\'affaires',v:fmt(dash.value.totalRevenue)},{l:'Produits actifs',v:products.value.filter(p=>p.active).length}]);

  /* ---------- Formulaires ---------- */
  const editProduct=p=>{form.value=p?{...JSON.parse(JSON.stringify(p)),files:[]}:{name:'',description:'',price:null,discountPrice:null,stock:0,categoryId:null,active:true,images:[],files:[]};err.value='';modal.value='product'};
  const editCat=c=>{form.value=c?{...c}:{name:'',slug:'',active:true};err.value='';modal.value='cat'};
  const pickFiles=e=>{form.value.files.push(...e.target.files);e.target.value=''};
  const delImage=async im=>{
    try{await api(R.products+'/images/'+im.id,'DELETE');form.value.images=form.value.images.filter(x=>x.id!==im.id);loadProducts()}
    catch(e){err.value=e.message}
  };

  const save=async()=>{const f=form.value;
    if(!f.name?.trim())return err.value='Le nom est obligatoire.';
    saving.value=true;
    try{
      if(modal.value==='product'){
        if(!(f.price>0))return err.value='Prix invalide.';
        if(f.stock<0)return err.value='Stock invalide.';
        if(!f.categoryId)return err.value='Choisissez une catégorie.';
        const body={name:f.name,description:f.description||undefined,price:f.price,stock:f.stock||0,isActive:!!f.active,categoryId:f.categoryId};
        const saved=f.id?await api(R.products+'/'+f.id,'PATCH',body):await api(R.products,'POST',body);
        for(const file of f.files||[]){const fd=new FormData();fd.append('file',file);await api(R.products+'/'+saved.id+'/images','POST',fd)}
        await loadProducts();
      }else{
        const body={name:f.name,isActive:!!f.active,slug:f.slug?.trim() || undefined};
        f.id?await api(R.categories+'/'+f.id,'PATCH',body):await api(R.categories,'POST',body);
        await loadCats();
      }
      modal.value=null;toast('Enregistré');
    }catch(e){err.value=e.message}
    finally{saving.value=false}
  };

  /* ---------- Actions ---------- */
  const toggleProduct=async(p,v)=>{
    try{await api(R.products+'/'+p.id,'PATCH',{isActive:v});p.active=v;toast('Statut mis à jour')}
    catch(e){toast(e.message);loadProducts()}
  };
  const toggleCat=async(c,v)=>{
    try{await api(R.categories+'/'+c.id,'PATCH',{isActive:v});c.active=v;toast('Statut mis à jour')}
    catch(e){toast(e.message);loadCats()}
  };
  const delProduct=async p=>{
    if(!confirm('Supprimer « '+p.name+' » ?'))return;
    try{await api(R.products+'/'+p.id,'DELETE');products.value=products.value.filter(x=>x.id!==p.id);toast('Produit supprimé')}
    catch(e){toast(e.message)}
  };
  const delCat=async c=>{
    if(products.value.some(p=>p.categoryId===c.id))return alert('Cette catégorie contient encore des produits. Désactivez-la ou déplacez les produits.');
    if(!confirm('Supprimer cette catégorie ?'))return;
    try{await api(R.categories+'/'+c.id,'DELETE');cats.value=cats.value.filter(x=>x.id!==c.id)}
    catch(e){toast(e.message)}
  };
  const setStock=async(p,n)=>{
    n=Math.max(0,Number.isFinite(n)?n:0);
    try{await api(R.products+'/'+p.id,'PATCH',{stock:n});p.stock=n}
    catch(e){toast(e.message);loadProducts()}
  };
  const adj=(p,d)=>setStock(p,(p.stock||0)+d);
  const openOrder=o=>{cur.value=o;modal.value='order'};
  const setStatus=async(o,s)=>{
    try{await api(R.orders+'/'+o.id+'/status','PATCH',{status:ST_UI2API[s]});o.status=s;toast('Statut : '+s);dash.value=await api(R.dashboard)}
    catch(e){toast(e.message)}
  };
  const delOrder=async o=>{
    if(!confirm('Supprimer la commande '+o.ref+' ? Cette action est irréversible.'))return;
    try{
      await api(R.orders+'/'+o.id,'DELETE');
      orders.value=orders.value.filter(x=>x.id!==o.id);
      modal.value=null;
      dash.value=await api(R.dashboard);
      toast('Commande supprimée');
    }catch(e){toast(e.message)}
  };

  if (token.value) loadAll();

  return{auth,login,doLogin,logout,page,nav,go,mobileMenu,statuses,cats,products,orders,q,fcat,oq,ost,modal,form,cur,err,msg,saving,fmt,catName,toast,badge,filteredProducts,filteredOrders,newCount,lowStock,stats,editProduct,editCat,pickFiles,delImage,save,toggleProduct,toggleCat,delProduct,delCat,setStock,adj,openOrder,setStatus,delOrder};
  }
}
</script>
