# Guide API pour le frontend

## Base URL et outils

En développement, l'API est disponible par défaut sur `http://localhost:3000`. La valeur peut être modifiée avec `PORT`.

- Documentation interactive Swagger : `GET /api/docs`
- Racine de test : `GET /` retourne la chaîne `Hello World!`
- Les fichiers image sont servis depuis `/uploads/`.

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

Un compte administrateur se crée côté serveur avec `npm run admin:create`; il n'existe pas de route publique d'inscription. Une connexion incorrecte renvoie `401`. La route de connexion est limitée à 5 requêtes par minute.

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

Envoyer `POST /products/:id/images` avec `Content-Type: multipart/form-data` et un champ fichier nommé `file`. Seuls les fichiers image jusqu'à 5 Mo sont acceptés. La réponse contient l'image créée, dont `url` est un chemin relatif, par exemple `/uploads/products/<nom-fichier>`. Pour construire une URL affichable, préfixer ce chemin avec la base URL de l'API. Supprimer avec `DELETE /products/images/:imageId`.

## Commandes

La création est publique. Exemple (`POST /orders`) :

```json
{
  "fullName": "Ada Lovelace",
  "phone": "+2250700000000",
  "address": "Abidjan, Cocody",
  "items": [
    {
      "productId": "d9428888-122b-11e1-b85c-61cd3cbb3210",
      "quantity": 2
    }
  ]
}
```

`fullName`, `phone` et `items` sont requis; `address` est optionnel. `items` doit contenir au moins un article. Chaque `productId` doit être un UUID et `quantity` un entier supérieur ou égal à 1. Le serveur calcule le total depuis les prix en base, décrémente le stock dans la même transaction et renvoie :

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

Les erreurs sont renvoyées en JSON avec `statusCode`, `message` et `timestamp`. Selon l'erreur, `message` peut être un texte ou le détail de validation NestJS. Les principaux statuts rencontrés sont `400` (données invalides, stock insuffisant ou image invalide), `401` (identifiants ou jeton invalides), `404` (ressource absente) et `500` (erreur serveur).

La validation globale supprime les propriétés non déclarées dans les DTO et convertit les valeurs compatibles. Une réponse `401` sur une route admin signifie généralement que le jeton manque ou a expiré : se reconnecter puis renvoyer le nouveau jeton.
