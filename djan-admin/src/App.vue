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
    <p class="text-xs text-gray-500 mt-4 text-center">Démo : admin@djan.ci / admin123</p>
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
    <button class="btn2 text-left" @click="auth=false">Déconnexion</button>
  </aside>

  <main class="flex-1 md:ml-60 p-4 md:p-8 pb-24 md:pb-8 min-w-0">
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
            <td><input type="checkbox" v-model="p.active" @change="toast('Statut mis à jour')"></td>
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
          <div class="flex justify-between"><h3 class="font-semibold">{{c.name}}</h3><label class="text-xs flex items-center gap-1"><input type="checkbox" v-model="c.active"> active</label></div>
          <p class="text-sm text-gray-600 my-1">{{c.description}}</p>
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
            <input type="number" min="0" v-model.number="p.stock" class="inp !w-20 mx-1 text-center">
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
        <thead><tr><th>Réf.</th><th>Client</th><th>Livraison</th><th>Total</th><th>Date</th><th>Statut</th></tr></thead>
        <tbody>
          <tr v-for="o in filteredOrders" :key="o.id" class="cursor-pointer hover:bg-white/40" @click="openOrder(o)">
            <td class="font-medium">{{o.ref}}</td><td>{{o.name}}<br><span class="text-xs text-gray-500">{{o.phone}}</span></td><td>{{o.place}}</td><td>{{fmt(o.total)}}</td><td>{{o.date}}</td>
            <td><span :class="badge(o.status)" class="px-2 py-0.5 rounded-full text-xs">{{o.status}}</span></td></tr>
          <tr v-if="!filteredOrders.length"><td colspan="6" class="text-center text-gray-500 py-6">Aucune commande</td></tr>
        </tbody></table></div>
    </section>
  </main>

  <!-- NAV MOBILE -->
  <nav class="glass md:hidden fixed bottom-0 inset-x-0 z-30 flex justify-around p-2" style="padding-bottom:calc(.5rem + env(safe-area-inset-bottom,0px))">
    <button v-for="n in nav" :key="n.k" @click="go(n.k)" class="text-xs px-2 py-1 rounded-lg" :class="page===n.k?'bg-[#2c3e50] text-white':''">{{n.s}}</button>
  </nav>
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
          <p class="text-xs text-gray-600 mb-1">Images (URL) — l'étoile définit l'image principale</p>
          <div v-for="(im,i) in form.images" :key="i" class="flex gap-2 mb-2">
            <button class="btn2 !px-3" :class="im.isPrimary?'!bg-yellow-200':''" @click="primary(i)">★</button>
            <input v-model="im.url" class="inp" placeholder="https://...">
            <button class="btn2 text-red-600" @click="form.images.splice(i,1)">×</button>
          </div>
          <button class="btn2" @click="form.images.push({url:'',isPrimary:!form.images.length})">+ Image</button>
        </div>
        <label class="text-sm flex items-center gap-2"><input type="checkbox" v-model="form.active"> Produit actif (visible en boutique)</label>
      </div>
    </template>
    <!-- Catégorie -->
    <template v-if="modal==='cat'">
      <h3 class="font-serif text-xl font-bold mb-4">{{form.id?'Modifier':'Nouvelle'}} catégorie</h3>
      <input v-model="form.name" class="inp mb-3" placeholder="Nom *">
      <textarea v-model="form.description" class="inp" rows="3" placeholder="Description"></textarea>
    </template>
    <p v-if="err" class="text-red-600 text-sm mt-3">{{err}}</p>
    <div v-if="modal!=='order'" class="flex justify-end gap-2 mt-5"><button class="btn2" @click="modal=null">Annuler</button><button class="btn" @click="save">Enregistrer</button></div>

    <!-- Commande -->
    <template v-if="modal==='order'">
      <div class="flex justify-between items-start mb-3"><h3 class="font-serif text-xl font-bold">{{cur.ref}}</h3><button @click="modal=null" class="text-2xl leading-none">×</button></div>
      <div class="text-sm space-y-1 mb-3">
        <p><b>{{cur.name}}</b> — {{cur.phone}}</p>
        <p>Livraison : {{cur.place}}<span v-if="cur.details"> ({{cur.details}})</span></p>
        <p v-if="cur.comment" class="italic text-gray-600">« {{cur.comment}} »</p>
      </div>
      <table class="w-full text-sm mb-3"><tbody>
        <tr v-for="it in cur.items"><td class="!px-0">{{it.name}} × {{it.qty}}</td><td class="!px-0 text-right">{{fmt(it.qty*it.price)}}</td></tr>
        <tr><td class="!px-0 text-gray-500">Frais de livraison</td><td class="!px-0 text-right">{{fmt(cur.fee)}}</td></tr>
        <tr class="font-semibold"><td class="!px-0">Total</td><td class="!px-0 text-right">{{fmt(cur.total)}}</td></tr>
      </tbody></table>
      <label class="text-xs text-gray-600">Statut</label>
      <select class="inp mb-3" :value="cur.status" @change="setStatus(cur,$event.target.value)"><option v-for="s in statuses">{{s}}</option></select>
      <a :href="'https://wa.me/'+cur.phone.replace(/\D/g,'')" target="_blank" rel="noopener" class="btn2 inline-block">Contacter sur WhatsApp</a>
    </template>
  </div>
</div>

<div v-if="msg" class="fixed top-4 right-4 z-[60] bg-[#2c3e50] text-white text-sm px-4 py-2 rounded-xl shadow-lg">{{msg}}</div>
</div>
</template>

<script lang="ts">
// @ts-nocheck
import { ref, reactive, computed, watch } from 'vue'
export default {
  setup() {
  const auth=ref(false),login=reactive({email:'',pass:'',err:''}),page=ref('dashboard');
  const nav=[{k:'dashboard',l:'Tableau de bord',s:'Accueil'},{k:'products',l:'Produits',s:'Produits'},{k:'categories',l:'Catégories',s:'Catég.'},{k:'stock',l:'Stocks',s:'Stocks'},{k:'orders',l:'Commandes',s:'Cmd'}];
  const statuses=['Nouvelle','Confirmée','En préparation','En livraison','Livrée','Annulée'];
  const cats=ref([{id:1,name:'Vêtements',description:'Pagnes, tenues et accessoires',active:true},{id:2,name:'Décoration',description:'Objets artisanaux pour la maison',active:true},{id:3,name:'Bijoux',description:'Colliers, bracelets et bagues',active:true}]);
  const products=ref([
    {id:1,name:'Boubou brodé',description:'Tissu coton, broderie main.',price:35000,discountPrice:29000,stock:12,categoryId:1,active:true,images:[]},
    {id:2,name:'Masque Baoulé',description:'Sculpture en bois.',price:18000,discountPrice:null,stock:4,categoryId:2,active:true,images:[]},
    {id:3,name:'Collier perles',description:'Perles colorées.',price:7500,discountPrice:null,stock:40,categoryId:3,active:true,images:[]},
    {id:4,name:'Sac en raphia',description:'Fait main.',price:12000,discountPrice:10000,stock:0,categoryId:1,active:false,images:[]}]);
  const orders=ref([
    {id:1,ref:'DJ-1005',name:'Awa Koné',phone:'+225 07 11 22 33',place:'Cocody, Abidjan',details:'Près de la pharmacie',comment:'Appeler avant',items:[{name:'Boubou brodé',qty:1,price:29000}],fee:2000,total:31000,status:'Nouvelle',date:'05/10/2026'},
    {id:2,ref:'DJ-1004',name:'Yao Kouadio',phone:'+225 05 44 55 66',place:'Yopougon',details:'',comment:'',items:[{name:'Collier perles',qty:2,price:7500},{name:'Masque Baoulé',qty:1,price:18000}],fee:2500,total:35500,status:'En livraison',date:'04/10/2026'},
    {id:3,ref:'DJ-1003',name:'Fatou Traoré',phone:'+225 01 77 88 99',place:'Marcory',details:'',comment:'',items:[{name:'Collier perles',qty:1,price:7500}],fee:1500,total:9000,status:'Livrée',date:'01/10/2026'}]);
  const q=ref(''),fcat=ref(''),oq=ref(''),ost=ref(''),modal=ref(null),form=ref({}),cur=ref({}),err=ref(''),msg=ref('');
  const fmt=n=>new Intl.NumberFormat('fr-FR').format(n||0)+' FCFA';
  const catName=id=>(cats.value.find(c=>c.id===id)||{}).name||'—';
  const toast=t=>{msg.value=t;setTimeout(()=>msg.value='',2000)};
  const badge=s=>({'Nouvelle':'bg-orange-200 text-orange-800','Confirmée':'bg-sky-200 text-sky-800','En préparation':'bg-yellow-200 text-yellow-800','En livraison':'bg-indigo-200 text-indigo-800','Livrée':'bg-green-200 text-green-800','Annulée':'bg-red-200 text-red-800'}[s]);
  const go=k=>{page.value=k;location.hash=k};
  const doLogin=()=>{if(login.email==='admin@djan.ci'&&login.pass==='admin123'){auth.value=true;login.err=''}else login.err='Identifiants incorrects.'};
  const filteredProducts=computed(()=>products.value.filter(p=>p.name.toLowerCase().includes(q.value.toLowerCase())&&(!fcat.value||p.categoryId===fcat.value)));
  const filteredOrders=computed(()=>{const s=oq.value.toLowerCase();return orders.value.filter(o=>(!ost.value||o.status===ost.value)&&(o.ref+o.name+o.phone).toLowerCase().includes(s))});
  const newCount=computed(()=>orders.value.filter(o=>o.status==='Nouvelle').length);
  const lowStock=computed(()=>products.value.filter(p=>p.stock<=5));
  const stats=computed(()=>[{l:'Commandes',v:orders.value.length},{l:'Nouvelles',v:newCount.value},{l:'Chiffre d\'affaires',v:fmt(orders.value.filter(o=>o.status!=='Annulée').reduce((a,o)=>a+o.total,0))},{l:'Produits actifs',v:products.value.filter(p=>p.active).length}]);
  const editProduct=p=>{form.value=p?JSON.parse(JSON.stringify(p)):{name:'',description:'',price:null,discountPrice:null,stock:0,categoryId:null,active:true,images:[]};err.value='';modal.value='product'};
  const editCat=c=>{form.value=c?{...c}:{name:'',description:'',active:true};err.value='';modal.value='cat'};
  const primary=i=>form.value.images.forEach((im,j)=>im.isPrimary=i===j);
  const save=()=>{const f=form.value;
    if(!f.name?.trim())return err.value='Le nom est obligatoire.';
    if(modal.value==='product'){
      if(!(f.price>0))return err.value='Prix invalide.';
      if(f.discountPrice&&f.discountPrice>=f.price)return err.value='Le prix promo doit être inférieur au prix.';
      if(f.stock<0)return err.value='Stock invalide.';
      if(!f.categoryId)return err.value='Choisissez une catégorie.';
      f.images=f.images.filter(i=>i.url.trim());if(f.images.length&&!f.images.some(i=>i.isPrimary))f.images[0].isPrimary=true;
      f.images.sort((a,b)=>b.isPrimary-a.isPrimary);
      if(f.id)products.value[products.value.findIndex(p=>p.id===f.id)]=f;else products.value.unshift({...f,id:Date.now()});
    }else{
      if(f.id)cats.value[cats.value.findIndex(c=>c.id===f.id)]=f;else cats.value.push({...f,id:Date.now()});
    }
    modal.value=null;toast('Enregistré');};
  const delProduct=p=>{if(confirm('Supprimer « '+p.name+' » ?')){products.value=products.value.filter(x=>x.id!==p.id);toast('Produit supprimé')}};
  const delCat=c=>{if(products.value.some(p=>p.categoryId===c.id))return alert('Cette catégorie contient encore des produits. Désactivez-la ou déplacez les produits.');if(confirm('Supprimer cette catégorie ?'))cats.value=cats.value.filter(x=>x.id!==c.id)};
  const adj=(p,d)=>{p.stock=Math.max(0,(p.stock||0)+d)};
  const openOrder=o=>{cur.value=o;modal.value='order'};
  const setStatus=(o,s)=>{o.status=s;toast('Statut : '+s)};
  watch(()=>products.value.map(p=>p.stock),v=>v.forEach((s,i)=>{if(!(s>=0))products.value[i].stock=0}));
  return{auth,login,doLogin,page,nav,go,statuses,cats,products,orders,q,fcat,oq,ost,modal,form,cur,err,msg,fmt,catName,toast,badge,filteredProducts,filteredOrders,newCount,lowStock,stats,editProduct,editCat,primary,save,delProduct,delCat,adj,openOrder,setStatus};
  }
}
</script>
