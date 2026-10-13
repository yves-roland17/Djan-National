# Djan National — Administration

Interface Vue 3 + Vite pour gérer les produits, catégories, stocks et commandes via l'API NestJS du dossier `backend`.

## Démarrage

1. Démarrer PostgreSQL et l'API backend. Créer au moins un administrateur avec `npm run admin:create` depuis le dossier `backend`.
2. Dans ce dossier, créer `.env.local` avec l'URL de l'API :

   ```env
   VITE_API_URL=http://localhost:3000
   ```

3. Installer les dépendances et démarrer l'interface :

   ```sh
   npm install
   npm run dev
   ```

L'interface utilise l'authentification `POST /auth/login` et conserve le jeton JWT dans le stockage local du navigateur. Les routes d'administration nécessitent ce jeton. En production, ajouter l'origine de l'interface admin à `CORS_ORIGINS` dans la configuration du backend.

## Fonctionnalités connectées

- Connexion et déconnexion administrateur
- Consultation et modification des produits, y compris les produits désactivés
- Gestion du stock et des images produit
- Gestion des catégories
- Consultation des commandes, changement de statut et indicateurs du tableau de bord
