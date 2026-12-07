# Guide API pour le frontend

## Base URL et outils

En développement, l'API est disponible par défaut sur `http://localhost:3000`. La valeur peut être modifiée avec `PORT`.

- Documentation interactive Swagger : `GET /api/docs`
- Racine de test : `GET /` retourne la chaîne `Hello World!`
- Les images produit sont stockées dans MinIO et servies depuis l'URL publique configurée.

Pour un déploiement Vercel, définir `backend` comme répertoire racine du projet; l'entrée Express est `api/index.ts`. Configurer au minimum `DATABASE_URL`, `JWT_SECRET`, `WHATSAPP_BUSINESS_PHONE` et `CORS_ORIGINS` dans les variables d'environnement Vercel. `DATABASE_URL_UNPOOLED` est utilisée pour les migrations, pas par les requêtes de l'API.

Les réponses sont au format JSON, sauf l'envoi d'une image. Les listes ne sont pas paginées. Les routes de lecture du catalogue sont publiques; les routes de gestion nécessitent un jeton administrateur.

## Authentification

Se connecter avec un compte administrateur existant :

```http
POST /auth/login
Content-Type: application/json
```

```json
{
  "email": "admin@boutique.com",
  "password": "mot-de-passe-admin"
}
```

Réponse `201` :

```json
{
  "accessToken": "<jwt>",
  "admin": {
    "id": "uuid",
    "email": "admin@boutique.com"
  }
}
```

Pour les routes protégées, envoyer le jeton dans l'en-tête :

```http
Authorization: Bearer <jwt>
```

Un compte administrateur se crée côté serveur avec `npm run admin:create`; il n'existe pas de route publique d'inscription. Depuis `backend`, définir `ADMIN_EMAIL` et `ADMIN_PASSWORD` dans le fichier `.env` (mot de passe d'au moins 12 caractères), puis lancer la commande. Ces variables peuvent aussi être fournies directement dans l'environnement du processus. Une connexion incorrecte renvoie `401`. La route de connexion est limitée à 5 requêtes par minute.

## Routes

| Méthode  | Route                       | Accès  | Usage                                               |
| -------- | --------------------------- | ------ | --------------------------------------------------- |
| `POST`   | `/auth/login`               | Public | Ouvrir une session administrateur                   |
| `GET`    | `/categories`               | Public | Lister les catégories                               |
| `GET`    | `/categories/:id`           | Public | Lire une catégorie                                  |
| `POST`   | `/categories`               | Admin  | Créer une catégorie                                 |
| `PATCH`  | `/categories/:id`           | Admin  | Modifier une catégorie                              |
| `DELETE` | `/categories/:id`           | Admin  | Supprimer une catégorie                             |
| `GET`    | `/products`                 | Public | Lister les produits actifs, avec filtres optionnels |
| `GET`    | `/products/admin/all`       | Admin  | Lister tous les produits, y compris inactifs        |
| `GET`    | `/products/:id`             | Public | Lire un produit                                     |
| `POST`   | `/products`                 | Admin  | Créer un produit                                    |
| `PATCH`  | `/products/:id`             | Admin  | Modifier un produit                                 |
| `DELETE` | `/products/:id`             | Admin  | Supprimer un produit                                |
| `POST`   | `/products/:id/images`      | Admin  | Ajouter une image au produit                        |
| `DELETE` | `/products/images/:imageId` | Admin  | Supprimer une image                                 |
| `POST`   | `/orders`                   | Public | Créer une commande                                  |
| `GET`    | `/orders`                   | Admin  | Lister les commandes                                |
| `GET`    | `/orders/stats/dashboard`   | Admin  | Obtenir les indicateurs du tableau de bord          |
| `GET`    | `/orders/:id`               | Admin  | Lire une commande                                   |
| `PATCH`  | `/orders/:id/status`        | Admin  | Changer le statut d'une commande                    |

Les requêtes `POST` et `PATCH` de données JSON utilisent `Content-Type: application/json`. Les réponses de création ont le statut HTTP `201`; les lectures et modifications réussies ont le statut `200`.

## Catégories

`GET /categories` retourne toutes les catégories. Pour ne récupérer que les catégories actives, utiliser `GET /categories?active=true`. Les autres valeurs de `active` n'activent pas ce filtre.

Exemple de création (`POST /categories`) :

```json
{
  "name": "Accessoires",
  "slug": "accessoires",
  "isActive": true
}
```

`name` est requis. `slug` et `isActive` sont optionnels; `isActive` vaut `true` par défaut. `PATCH /categories/:id` accepte les mêmes champs, tous optionnels. La lecture d'une catégorie inconnue renvoie `404`.

## Produits

`GET /products` retourne uniquement les produits actifs, triés du plus récent au plus ancien. Filtres combinables :

- `categoryId` : UUID de catégorie.
- `search` : recherche insensible à la casse dans le nom.

Exemple : `GET /products?categoryId=<uuid>&search=t-shirt`.

L'administration peut utiliser `GET /products/admin/all` avec un jeton Bearer pour gérer aussi les produits désactivés. Cette route accepte les mêmes filtres et renvoie les produits actifs comme inactifs.

Une lecture de produit (`GET /products/:id`) inclut sa catégorie et ses images. Exemple de création (`POST /products`) :

```json
{
  "name": "T-shirt imprimé",
  "description": "Coton 100 %, coupe régulière",
  "price": 5000,
  "stock": 20,
  "isActive": true,
  "categoryId": "d9428888-122b-11e1-b85c-61cd3cbb3210"
}
```

`name`, `price` et `categoryId` sont requis. `price` et `stock` doivent être positifs ou nuls; `stock` vaut `0` par défaut et `isActive` vaut `true`. `PATCH /products/:id` accepte ces champs de façon partielle. Un identifiant de catégorie invalide renvoie `400`; un produit introuvable renvoie `404`.

### Images produit

Envoyer `POST /products/:id/images` avec `Content-Type: multipart/form-data` et un champ fichier nommé `file`. Les formats acceptés sont JPEG, PNG, WebP et GIF, jusqu'à 5 Mo. Le backend transfère le fichier à MinIO ; la réponse contient une URL publique absolue enregistrée dans `product_images.url`, directement utilisable par la boutique. Supprimer avec `DELETE /products/images/:imageId` supprime l'objet MinIO puis l'enregistrement.

Configurer `MINIO_ENDPOINT` (adresse utilisée par le backend), `MINIO_PUBLIC_URL` (adresse joignable par le navigateur), `MINIO_BUCKET`, `MINIO_ACCESS_KEY` et `MINIO_SECRET_KEY`. Le bucket doit autoriser la lecture anonyme des objets produit ; les identifiants d'écriture restent privés au backend. Pour le développement local avec Docker Compose, le bucket `djan-products` est créé et configuré automatiquement en lecture publique. Remplacer impérativement les identifiants par défaut avant toute exposition hors développement.

Pour démarrer le stack local, depuis `backend`, renseigner les variables MinIO dans `.env` (ou utiliser les valeurs réservées au développement de Compose), puis lancer `docker compose up -d`. MinIO est disponible sur `http://localhost:9000` et sa console sur `http://localhost:9001`. Si le backend est lancé directement avec `npm run start:dev`, utiliser `MINIO_ENDPOINT=http://localhost:9000` et démarrer MinIO ainsi que le service `minio-init` avec Compose. En production, `MINIO_PUBLIC_URL` doit être l'URL HTTPS publique du bucket ou du proxy/CDN placé devant lui.

Cloudflare R2 peut remplacer MinIO en production. Utiliser l'endpoint S3 du compte R2 dans `MINIO_ENDPOINT`, l'URL publique du bucket dans `MINIO_PUBLIC_URL`, et définir `MINIO_PUBLIC_PATH_STYLE=false`. Le bucket doit être configuré en lecture publique ou relié à un domaine personnalisé ; les clés R2 restent privées et sont à renseigner uniquement dans les variables d'environnement du backend.

## Commandes

La création est publique. Exemple (`POST /orders`) :

```json
{
  "fullName": "Ada Lovelace",
  "phone": "+2250700000000",
  "address": "Abidjan, Cocody",
  "deliveryDetails": "Près de la pharmacie",
  "comment": "Appeler à l'arrivée",
  "items": [
    {
      "productId": "d9428888-122b-11e1-b85c-61cd3cbb3210",
      "quantity": 2
    }
  ]
}
```

`fullName`, `phone` et `items` sont requis; `address`, `deliveryDetails` et `comment` sont optionnels. Les précisions de livraison sont limitées à 500 caractères et le commentaire à 1000 caractères. `items` doit contenir au moins un article. Chaque `productId` doit être un UUID et `quantity` un entier supérieur ou égal à 1. Le serveur calcule le total depuis les prix en base, décrémente le stock dans la même transaction, enregistre les précisions et commentaires, puis les inclut dans le message WhatsApp.

La migration `AddOrderDeliveryDetailsAndComment` ajoute les colonnes correspondantes à `orders`. Elle est appliquée automatiquement par `npm run start:prod`; pour une base de production, reconstruire le backend avec la migration incluse avant le redémarrage.

```json
{
  "order": {
    "id": "uuid",
    "status": "pending",
    "total": "10000.00",
    "createdAt": "2026-09-30T12:00:00.000Z",
    "customer": {
      "id": "uuid",
      "fullName": "Ada Lovelace",
      "phone": "+2250700000000",
      "address": "Abidjan, Cocody"
    },
    "items": [
      {
        "id": "uuid",
        "quantity": 2,
        "unitPrice": "5000.00",
        "product": {
          "id": "uuid",
          "name": "T-shirt imprimé"
        }
      }
    ]
  },
  "whatsappLink": "https://wa.me/..."
}
```

L'exemple montre les champs principaux; les objets `product` et `category` renvoyés par les lectures peuvent contenir d'autres propriétés. Les valeurs monétaires provenant de PostgreSQL peuvent être des chaînes décimales : le frontend doit les convertir explicitement en nombre pour les calculs et les formater pour l'affichage. Un produit inexistant renvoie `404`; un stock insuffisant renvoie `400`.

Routes d'administration :

- `GET /orders` retourne les commandes, les plus récentes d'abord, avec client et articles. Le filtre optionnel `status` accepte `pending`, `confirmed`, `delivered` ou `cancelled`.
- `GET /orders/:id` retourne une commande avec client et produits des articles.
- `PATCH /orders/:id/status` attend `{"status":"confirmed"}`. Valeurs possibles : `pending`, `confirmed`, `delivered`, `cancelled`.
- `GET /orders/stats/dashboard` retourne `{ "totalOrders": 0, "pendingOrders": 0, "totalRevenue": 0 }`. Le chiffre d'affaires exclut les commandes annulées.

## Erreurs et validation

Les erreurs sont renvoyées en JSON avec `statusCode`, `message` et `timestamp`. Les principaux statuts rencontrés sont `400` (données invalides, stock insuffisant ou image invalide), `401` (identifiants ou jeton invalides), `404` (ressource absente) et `500` (erreur serveur).

La validation globale supprime les propriétés non déclarées dans les DTO et convertit les valeurs compatibles. Une réponse `401` sur une route admin signifie généralement que le jeton manque ou a expiré : se reconnecter puis renvoyer le nouveau jeton.
