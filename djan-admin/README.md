# Djan National — Admin (front)

Vue 3 + Vite + Tailwind CSS.

    npm install
    npm run dev

Démo : admin@djan.ci / admin123 (données fictives en mémoire).

## À brancher sur l'API NestJS
- POST /auth/login, POST /auth/logout
- GET/POST/PATCH/DELETE /products, /categories
- GET /orders, GET /orders/:id, PATCH /orders/:id/status

Le code est dans src/App.vue ; prochaine étape logique : le découper en vues
(vue-router), stores (Pinia) et services Axios.
