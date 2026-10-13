# Djan National — Frontend (Vue 3 + TypeScript)

Boutique en ligne, commande sans compte, finalisation via WhatsApp. PWA installable.

## Démarrage
```bash
npm install
npm run dev
npm run build          # typecheck + build + service worker
```

Pour personnaliser l'URL de l'API, créez `frontend/.env.local` à partir de `.env.example`. La valeur par défaut pointe sur `http://localhost:3000`.

## Variables d'environnement
- `VITE_API_URL` : URL racine de l'API NestJS (défaut : `http://localhost:3000`).
- `VITE_ASSETS_URL` : origine optionnelle pour les images si elles sont servies séparément de l'API.
- `VITE_WHATSAPP_NUMBER` : numéro de la boutique (utilisé pour le lien de contact général), au format international sans `+`.

En production, définir `VITE_API_URL` avant le build. Le backend doit autoriser l'origine du site dans `CORS_ORIGINS`.
Les URLs d'images enregistrées par le backend pointent vers `MINIO_PUBLIC_URL` : cette adresse MinIO (ou son CDN/proxy) doit être joignable depuis le navigateur des visiteurs. Le bucket d'images produit doit autoriser la lecture publique, mais jamais l'écriture publique.

En local, le stack backend démarre MinIO avec `cd backend && docker compose up -d`. En production, exposer le stockage via HTTPS et configurer `MINIO_PUBLIC_URL` sur son domaine public.

## Contrat API
- `GET /products`, `GET /products/:id`, `GET /categories`
- `POST /orders` avec `{ fullName, phone, address, deliveryDetails?, comment?, items: [{ productId, quantity }] }`
  → répond `{ order, whatsappLink }`. Le serveur contrôle les prix et le stock, enregistre la commande et prépare le lien WhatsApp.

Les commandes conservent les précisions et le commentaire saisis lors du paiement ; ils sont inclus dans le message WhatsApp envoyé à la boutique.

## À remplacer
Icônes `public/pwa-*.png`, `public/favicon.svg`, image du hero (`HomeView.vue`) : ce sont des placeholders.
