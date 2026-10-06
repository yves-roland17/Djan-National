# Djan National — Frontend (Vue 3 + TypeScript)

Boutique en ligne, commande sans compte, finalisation via WhatsApp. PWA installable.

## Démarrage
```bash
npm install
cp .env.example .env   # renseigner VITE_API_URL et VITE_WHATSAPP_NUMBER
npm run dev
npm run build          # typecheck + build + service worker
```

## Variables d'environnement
- `VITE_API_URL` : URL de l'API NestJS
- `VITE_ASSETS_URL` : préfixe des images si l'API renvoie des chemins relatifs (optionnel)
- `VITE_WHATSAPP_NUMBER` : numéro de la boutique, format international sans `+`

## Contrat API attendu (§14 du cahier des charges)
- `GET /products`, `GET /products/:id`, `GET /categories`
- `POST /orders` avec `{ customer: { fullName, phone, deliveryLocation, deliveryDetails? }, comment?, items: [{ productId, quantity }] }`
  → doit renvoyer au minimum `{ reference }`. Si présents, `subtotal`, `deliveryFee`, `total`, `whatsappUrl` ou `whatsappMessage` sont utilisés ; sinon le message WhatsApp est construit côté client.

## À remplacer
Icônes `public/pwa-*.png`, `public/favicon.svg`, image du hero (`HomeView.vue`) : ce sont des placeholders.
