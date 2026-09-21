# 🛒 Boutique Djan National

Une boutique e-commerce moderne permettant aux clients d'acheter des produits **sans créer de compte**.

Le client sélectionne ses produits, les ajoute à son panier, renseigne ses informations de livraison puis est automatiquement redirigé vers WhatsApp avec le récapitulatif complet de sa commande.

---

## ✨ Fonctionnalités

### 👤 Côté Client

- Consultation des produits
- Recherche de produits
- Navigation par catégories
- Fiche détaillée produit
- Galerie d'images
- Gestion du panier
- Modification des quantités
- Calcul automatique des montants
- Achat sans inscription
- Saisie des informations de livraison
- Récapitulatif de commande
- Redirection vers WhatsApp

### 🔐 Côté Administration

- Authentification sécurisée
- Dashboard
- Gestion des produits
- Gestion des catégories
- Gestion des images
- Gestion des stocks
- Gestion des commandes
- Suivi du statut des commandes

---

## 🚀 Parcours utilisateur

```text
Accueil
   ↓
Catalogue
   ↓
Fiche Produit
   ↓
Ajouter au Panier
   ↓
Panier
   ↓
Informations Client
   ↓
Récapitulatif
   ↓
Création de Commande
   ↓
WhatsApp
```

---

## 📋 Informations demandées au client

Aucune inscription n'est nécessaire.

Les informations sont demandées uniquement lors de la validation de la commande.

### Obligatoires

- Nom et prénom
- Numéro de téléphone
- Adresse ou lieu de livraison

### Optionnelles

- Complément d'adresse
- Commentaire

---

## 📱 Commande via WhatsApp

Après validation :

1. La commande est enregistrée en base de données.
2. Une référence unique est générée.
3. Un message WhatsApp est préparé.
4. Le client est redirigé vers WhatsApp.

### 