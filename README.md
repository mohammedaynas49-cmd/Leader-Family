# Dar Al Karama — Maison de solidarité (دار الكرامة)

Refonte améliorée du site **Dar Al Karama** en **Next.js 15 (App Router, TypeScript, Tailwind CSS v4)**, bilingue **Français / Arabe (RTL)**, dotée d’un **espace d’administration complet (`/admin`)** avec gestion multi-utilisateurs par rôles (**Administrateur / Éditeur**) et **synchronisation Google Sheets (« Textes du site »)**, prête pour un déploiement immédiat sur **Vercel**.

---

## ✨ Ce qui a été ajouté / amélioré

- **Identité visuelle fidèle et enrichie** : palette chaleureuse (`#f3eee6`, `#fffdf8`, `#24382e`, `#8d3b2e`, `#a6844a`), typographies `Newsreader` + `Outfit` (FR) et `Noto Naskh Arabic` + `Noto Sans Arabic` (AR RTL), les 12 photographies d'origine embarquées localement dans `public/photos/`.
- **Toutes les pages publiques dynamiques** :
  - `/` (Accueil : Hero, chiffres clés, bandeau équipe, 4 piliers, Qui nous sommes, Nos actions, **graphique interactif de transparence + simulateur MAD**, témoignages, actualités à la une, **sélecteur rapide de don**, partenaires)
  - `/a-propos` (Histoire, frise chronologique 2014–2025, équipe complète, transparence, villes d'intervention)
  - `/actions` & `/actions/[slug]` (Filtrage par catégorie, détail pratique, récit terrain, budget mensuel indicatif)
  - `/actualites` & `/actualites/[slug]` (Recherche, filtres, temps de lecture, partage, articles liés)
  - `/parrainage` (Respect strict de la confidentialité : pseudonymes uniquement, zéro photo d'enfant, filtre par statut, formulaire d'intention)
  - `/don` (Fréquence ponctuel/mensuel, affectation, répartition en temps réel, génération de référence `DAK-2026-XXXX` imprimable)
  - `/benevolat` (Missions + formulaire de candidature)
  - `/contact` (Coordonnées, permanence du mardi, formulaire de contact)
  - `/documents` (État public de la synchronisation Google Sheets & accès rapide à `/admin`)
- **Console d'administration complète (`/admin`)** :
  - **Connexion sécurisée multi-comptes** (`scrypt` + sel aléatoire, cookie `HttpOnly` signé HMAC-SHA256) avec rôles **Administrateur** et **Éditeur**.
  - **Textes du site (FR / AR)** : 85+ clés bilingues (ajout, modification, suppression, filtre par section, recherche, sauvegarde groupée, export CSV).
  - **Nos actions** : création, modification, réorganisation (↑/↓), brouillon/publié, suppression, éditeur dynamique de points « En pratique ».
  - **Actualités** : création, modification, mise à la une, brouillon/publié, suppression, paragraphes FR/AR.
  - **Équipe, Témoignages & Partenaires** : CRUD complet FR/AR.
  - **Parrainage (enfants suivis)** : CRUD complet sous pseudonyme (aucune photo d'enfant autorisée).
  - **Impact & Transparence** : chiffres clés, 4 aides, répartition financière (validation automatique = **100 %**), frise chronologique, villes, paliers de don.
  - **Demandes reçues (Boîte de réception)** : suivi des dons, parrainages, bénévoles et messages, statuts, notes internes, export CSV.
  - **Médiathèque** : galerie des 12 photos intégrées + import JPG/PNG/WebP (ou URL HTTPS) + copie d'URL + suppression.
  - **Utilisateurs & Rôles** *(Admin uniquement)* : création, activation/désactivation, changement de rôle, réinitialisation du mot de passe, suppression sécurisée.
  - **Google Sheets & Sauvegardes** *(Admin uniquement)* : configuration `Spreadsheet ID` / onglet `Textes du site`, Pull/Push direct via API Google Sheets v4 (JWT sans SDK lourd), import/export CSV, sauvegarde/restauration JSON, journal d'activité (Audit Log).

---

## 🔐 Comptes initiaux (développement / premier lancement)

| Rôle | Email | Mot de passe par défaut |
| --- | --- | --- |
| **Administrateur** | `admin@daralkarama.org` | `KaramaAdmin2026!` |
| **Éditeur** | `editeur@daralkarama.org` | `KaramaEdit2026!` |

> **Important avant la mise en ligne** : définissez `AUTH_SECRET`, `ADMIN_SEED_EMAIL` et `ADMIN_SEED_PASSWORD` sur Vercel, puis modifiez ou supprimez le compte éditeur de démo depuis `/admin` → **Utilisateurs**.

---

## 🚀 Déployer sur Vercel

1. Importez ce dossier dans un dépôt Git (GitHub/GitLab/Bitbucket) puis connectez-le à **Vercel**, **ou** exécutez `npx vercel` depuis la racine du projet.
2. Ajoutez les variables d'environnement dans **Vercel → Settings → Environment Variables** (voir `.env.example`) :
   - `AUTH_SECRET` (obligatoire en prod, généré via `openssl rand -base64 32`)
   - `ADMIN_SEED_EMAIL` et `ADMIN_SEED_PASSWORD`
3. **Persistance recommandée** : depuis l'onglet **Storage / Marketplace** de votre projet Vercel, activez **Upstash Redis** (anciennement Vercel KV). Les variables `KV_REST_API_URL` et `KV_REST_API_TOKEN` seront ajoutées automatiquement : toutes les modifications faites dans `/admin` persisteront alors durablement entre déploiements serverless.
4. **Synchronisation Google Sheets (« Textes du site »)** :
   - **Mode simple (lecture seule)** : publiez votre feuille au format CSV (`Fichier → Partager → Publier sur le web → CSV`) et collez l'URL dans `GOOGLE_SHEETS_CSV_URL` (ou dans `/admin` → Google Sheets).
   - **Mode complet (lecture + écriture bidirectionnelle)** : créez un **compte de service Google Cloud**, activez l'API Google Sheets, partagez la feuille `1H7kA7MpMIcqfiAFZiiuaGCYxMSTv3afbqwl6joOPKss` avec l'email du compte de service (rôle **Éditeur**), puis renseignez `GOOGLE_SERVICE_ACCOUNT_EMAIL` et `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` sur Vercel.
   - Vous pouvez aussi importer/exporter le fichier CSV (`key,fr,ar,group,label`) en un clic depuis `/admin`.

---

## 💻 Lancer en local

```bash
npm install
npm run dev
```

Puis ouvrez :
- Site public : `http://localhost:3000`
- Administration : `http://localhost:3000/admin`

Vérification de build :

```bash
npm run typecheck
npm run build
```
