# CompassionDay — Lecteur biblique

Application web (React + Node/Express + SQLite) avec :
- Lecture de la Bible (plusieurs versions, navigation livre/chapitre)
- Un message + une prière + un verset mis à jour chaque jour
- Un tableau de bord administrateur pour gérer le contenu quotidien et les versions

## Structure

```
bible-app/
├── backend/     API Express + base SQLite (better-sqlite3)
└── frontend/    App React (Vite + Tailwind)
```

## 1. Lancer le backend

```bash
cd backend
npm install
npm run seed          # crée la base, les 66 livres, 5 versions, un compte admin et un message du jour
npm run import:bible   # charge le texte intégral LSG + KJV (recommandé, quelques secondes)
npm run dev             # démarre l'API sur http://localhost:4000
```

Compte admin créé par le seed :
- Email : `admin@compassionday.local`
- Mot de passe : `ChangeMoi123!`

⚠️ **Change ce mot de passe et le `JWT_SECRET` dans `backend/.env` avant toute mise en ligne.**

## 2. Lancer le frontend

Dans un second terminal :

```bash
cd frontend
npm install
npm run dev       # démarre l'app sur http://localhost:5173
```

Ouvre http://localhost:5173 — l'app appelle l'API via `VITE_API_URL` (défini dans `frontend/.env`, par défaut `http://localhost:4000/api`).

## 3. Versions de la Bible

- **LSG** (Louis Segond 1910) et **KJV** (King James Version) : domaine public, **texte intégral inclus** (66 livres, plus de 62 000 versets — importés depuis des éditions USFM/JSON en domaine public).
- **S21, PDV, Semeur** : sous droit d'auteur (Société Biblique de Genève / Alliance Biblique / Biblica). Le texte n'est **pas** inclus. Utilise l'onglet *Versions & import* du tableau de bord admin pour importer, chapitre par chapitre, le texte que tu as le droit légal d'utiliser (édition que tu possèdes, API sous licence comme API.Bible, etc.).

### Recharger la Bible complète (LSG + KJV)

Le `npm run seed` insère uniquement quelques chapitres d'exemple. Pour charger les **66 livres en entier** :

```bash
cd backend
npm run seed          # une fois, pour créer la base et les métadonnées
npm run import:bible   # charge les 62 000+ versets LSG + KJV (quelques secondes)
```

Les fichiers sources sont dans `backend/src/data/full-bible/` (`lsg.json`, `kjv.json`).

## 4. Programmes (vidéo / audio)

En plus du message quotidien, l'admin peut publier des **programmes vidéo ou audio classés par sujet** (ex. Foi, Prière, Famille) :
- Vidéo : colle un lien YouTube ou Vimeo, il s'intègre automatiquement en lecteur.
- Audio : colle un lien direct vers un fichier `.mp3` hébergé ailleurs (l'appli n'héberge pas les fichiers elle-même).
- Visible côté public sur `/programmes`, avec filtre par sujet.
- Gestion dans le tableau de bord admin, onglet *Programmes*.

## 5. Prochaine étape : application mobile

Le backend (API REST) ne changera pas. Pour la version mobile, la suite logique est **React Native (Expo)**, qui réutilise :
- le même service `api.js` (à adapter légèrement)
- la même logique métier (contexte d'auth, appels API)
- seulement l'interface est à refaire avec des composants React Native au lieu de Tailwind/HTML

On pourra démarrer ça dès que la version web te convient.

## Déploiement

- **Backend** : n'importe quel hébergeur Node (Render, Railway, Fly.io, VPS...). Remplace SQLite par un volume persistant, ou migre vers PostgreSQL si tu veux plus de robustesse en production.
- **Frontend** : `npm run build` dans `frontend/` puis déploie le dossier `dist/` (Vercel, Netlify, etc.). Pense à définir `VITE_API_URL` vers l'URL de ton backend en production.
