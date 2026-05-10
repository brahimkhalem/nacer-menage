# 🏠 Nacer Ménage — Site E-Commerce

Site professionnel pour la vente d'électroménager en détail et gros.

## ✅ Fonctionnalités
- Catalogue de produits avec photos, prix, promotions
- Commandes clients avec formulaire complet (nom, wilaya, adresse, paiement)
- **Page Admin** : gestion des produits, commandes, carte Dahabia/CIB
- **Upload de photos** pour chaque produit
- **Base de données partagée** : toutes les commandes visibles sur tous les appareils
- Réseau social : Facebook, Instagram, WhatsApp, Google Maps

## 🚀 Comment déployer (Render.com — GRATUIT)

### Étape 1 — Créer un compte
- Allez sur https://render.com
- Cliquez "Sign Up" (gratuit)

### Étape 2 — Uploader le code
- Créez un compte GitHub sur https://github.com
- Créez un nouveau dépôt "nacer-menage"
- Uploadez tous les fichiers de ce dossier

### Étape 3 — Déployer sur Render
- Dans Render, cliquez "New +" → "Web Service"
- Connectez votre GitHub, sélectionnez le dépôt
- Paramètres :
  - **Build Command** : `npm install`
  - **Start Command** : `npm start`
  - **Environment** : Node
- Cliquez "Create Web Service"
- Votre site sera disponible sur : `https://nacer-menage.onrender.com`

## 🔐 Connexion Admin
- Cliquez "Admin" en haut du site
- Mot de passe par défaut : **nacer2024**
- Changez-le depuis l'onglet "Paiement" dans l'admin

## 📂 Structure des fichiers
```
nacer-menage/
├── server.js          ← Serveur principal
├── package.json       ← Dépendances Node.js
├── db.json           ← Base de données (créée automatiquement)
└── public/
    ├── index.html    ← Site web complet
    └── uploads/      ← Photos des produits
```

## 🛠 Développement local (test sur votre ordinateur)
```bash
npm install
npm start
# Ouvrez http://localhost:3000
```

## 📞 Contact
- Tel : 0783 37 56 49 / 0771 03 57 75
- Adresse : Rue Khoudi Slimane, Bordj Menaïel, Boumerdès
