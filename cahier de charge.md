# CAHIER DES CHARGES
# Boutique en ligne avec commande via WhatsApp

**Version :** 1.0

**Stack :** Vue.js 3 + NestJS + PostgreSQL + WhatsApp

Document de référence pour la conception, le développement et la mise en production de la boutique.

---

# 1. Présentation du projet

Le projet consiste à développer une boutique en ligne permettant aux clients de consulter des produits, de les ajouter à un panier et de passer une commande sans créer de compte.

Le client renseigne ses informations uniquement au moment de la commande. Après validation, il est redirigé vers WhatsApp avec le récapitulatif de sa commande.

---

# 2. Objectifs

- Créer une boutique moderne, rapide et responsive.
- Permettre l'achat sans inscription ni connexion côté client.
- Faciliter la recherche et la consultation des produits.
- Permettre la gestion d'un panier avec plusieurs produits.
- Calculer automatiquement les montants de la commande.
- Collecter les informations nécessaires à la livraison.
- Créer et conserver la commande dans la base de données.
- Rediriger le client vers WhatsApp avec le récapitulatif.
- Fournir un espace d'administration pour gérer produits, stocks et commandes.

---

# 3. Utilisateurs

## Client

- Consulte les produits.
- Utilise le panier.
- Renseigne ses informations.
- Finalise la commande via WhatsApp.

## Administrateur

- Se connecte à un espace sécurisé.
- Gère les produits.
- Gère les catégories.
- Gère les images.
- Gère les stocks.
- Gère les commandes.

---

# 4. Parcours client

Accueil → Catalogue → Fiche produit → Ajouter au panier → Panier → Informations client → Récapitulatif → Création de commande → WhatsApp

---

# 5. Pages de la boutique

## 5.1 Accueil

- Logo et navigation
- Recherche
- Catégories
- Produits populaires / nouveautés
- Promotions éventuelles
- Accès au panier
- Lien WhatsApp
- Informations de contact

## 5.2 Catalogue

- Liste des produits
- Recherche
- Filtre par catégorie
- Tri par prix ou nouveauté
- Affichage du prix et de la disponibilité

## 5.3 Détail produit

- Galerie d'images
- Nom
- Prix
- Prix promotionnel éventuel
- Description
- Stock disponible
- Sélecteur de quantité
- Bouton Ajouter au panier

## 5.4 Panier

- Image et nom du produit
- Prix unitaire
- Quantité modifiable
- Sous-total par produit
- Suppression d'un article
- Sous-total général
- Frais de livraison si applicable
- Total
- Bouton Passer la commande

## 5.5 Informations client

### Champs obligatoires

- Nom et prénom
- Numéro de téléphone
- Lieu de livraison

### Champs facultatifs

- Précisions sur le lieu
- Commentaire

**Aucune inscription et aucun mot de passe ne sont demandés au client.**

## 5.6 Récapitulatif

- Informations du client
- Produits
- Images
- Quantités
- Prix
- Sous-total
- Frais de livraison
- Total
- Modification 