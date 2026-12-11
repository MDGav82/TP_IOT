# TPs IOT — TaskFlow

Application mobile de gestion de tâches (Expo / React Native) reliée à une API Express et une base MySQL.

```
TP_IOT/
├── TaskFlow/       → application mobile (Expo)           voir TaskFlow/README.md
├── taskflow-api/   → API REST Express (port 3000)        voir taskflow-api/README.md
└── database/       → scripts SQL (schéma + données de test)
```

Détails de chaque partie (fonctionnalités, architecture, routes, limites) : [application](TaskFlow/README.md) · [API](taskflow-api/README.md).

## Prérequis

- [Node.js](https://nodejs.org/) (version LTS)
- [XAMPP](https://www.apachefriends.org/) (MySQL / MariaDB)
- L'application **Expo Go** sur le téléphone
- Le téléphone et le PC sur **le même réseau Wi-Fi**

## Lancement pas à pas

### 1. Récupérer le projet

```bash
git clone https://github.com/MDGav82/TP_IOT.git
cd TP_IOT
```

### 2. Démarrer MySQL

Ouvrir le **XAMPP Control Panel** et cliquer sur **Start** en face de **MySQL**.

### 3. Créer la base de données (une seule fois)

> ⚠️ `schema.sql` supprime et recrée la base `taskflow` : ne le relancer que pour repartir de zéro.

**Option A — en ligne de commande** (depuis le dossier `database/`, Git Bash) :

```bash
cd database
/c/xampp/mysql/bin/mysql.exe -u root --default-character-set=utf8mb4 < schema.sql
/c/xampp/mysql/bin/mysql.exe -u root --default-character-set=utf8mb4 < data.sql
/c/xampp/mysql/bin/mysql.exe -u root --default-character-set=utf8mb4 < migration_tp5.sql
```

**Option B — avec phpMyAdmin** : démarrer aussi **Apache** dans XAMPP, ouvrir <http://localhost/phpmyadmin>, onglet **Importer**, importer `schema.sql`, puis `data.sql`, puis `migration_tp5.sql`.

Résultat attendu : une base `taskflow` avec 2 utilisateurs, 4 catégories et 13 tâches, la table `taches` ayant en plus les colonnes du TP5 (`latitude`, `longitude`, `adresse`, `photo_url`, `date_echeance`).

**Données de démonstration** (optionnel, relançable avant chaque démo) : `demo.sql` remplace les tâches de Nabil et Sara par des tâches réalistes (descriptions, lieux à Paris, échéances calculées depuis la date du jour). Il ne touche pas aux comptes.

```bash
# Git Bash
/c/xampp/mysql/bin/mysql.exe -u root --default-character-set=utf8mb4 < demo.sql
```

```powershell
# PowerShell (le « < » n'y existe pas)
C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 -e "source demo.sql"
```

### 4. Lancer l'API

```bash
cd taskflow-api
npm install          # la première fois seulement
cp .env.example .env # la première fois seulement
npm start
```

Le fichier `.env` contient la connexion à la base et la clé des tokens. Les valeurs par défaut conviennent à XAMPP (utilisateur `root`, sans mot de passe) :

```
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=taskflow
JWT_SECRET=a_remplacer_par_une_longue_chaine_aleatoire
JWT_EXPIRATION=7d
```

Remplacer `JWT_SECRET` par une valeur aléatoire (sans `JWT_SECRET`, l'API refuse de démarrer) :

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Le terminal doit afficher :

```
API TaskFlow démarrée sur http://localhost:3000
WebSocket prêt sur ws://localhost:3000
```

Vérification dans le navigateur du PC : <http://localhost:3000/api/categories> renvoie la liste des catégories en JSON. Les routes des tâches demandent un compte : <http://localhost:3000/api/taches> répond `401 Token manquant ou invalide`, c'est normal.

Temps réel sans second téléphone : `node tests/clients.js` (dans `taskflow-api/`) simule deux appareils connectés et affiche les événements reçus à chaque création / modification / suppression.

> Laisser ce terminal ouvert pendant toute l'utilisation de l'application.

### 5. Lancer l'application

Dans un **deuxième terminal** :

```bash
cd TaskFlow
npm install          # la première fois seulement
npx expo start
```

Scanner le QR code affiché avec **Expo Go** (Android) ou l'appareil photo (iOS), puis se connecter avec un des [comptes de test](#comptes-de-test).

L'adresse de l'API est **détectée automatiquement** : l'application réutilise l'IP du PC qui lance Expo (voir `TaskFlow/src/services/api.js`). Rien à modifier en changeant de réseau (maison, école…).

## Comptes de test

| Utilisateur | Email | Mot de passe | Contenu |
|---|---|---|---|
| Nabil Rihani | `nabil.rihani@taskflow.dev` | `motdepasse123` | tâches du jeu de données |
| Sara Benali | `sara.benali@taskflow.dev` | `motdepasse456` | tâches du jeu de données |
| Camille Martin | `camille@example.com` | `Secret123!` | aucune tâche (compte créé par l'inscription) |

Comptes de démonstration uniquement : ces mots de passe ne protègent aucune donnée réelle.

Après une base **recréée** (étape 3), deux opérations sont nécessaires, depuis `taskflow-api/` avec l'API lancée :

```bash
# 1. data.sql insère Nabil et Sara avec des mots de passe en clair : on les hache (bcrypt)
node scripts/hacher-mots-de-passe.js

# 2. Camille n'est pas dans data.sql : on la crée via l'inscription (ou depuis l'écran « S'inscrire » de l'app)
curl -X POST http://localhost:3000/api/inscription -H "Content-Type: application/json" --data-binary "@tests/inscription.json"
```

Sous PowerShell, écrire `curl.exe` au lieu de `curl`.

## Dépannage

| Problème | Solution |
|---|---|
| « Impossible de joindre le serveur » dans l'app | Vérifier que l'API tourne (étape 4). Ouvrir `http://<IP-du-PC>:3000/api/categories` dans le navigateur **du téléphone** : si la page ne charge pas, c'est un problème réseau (lignes suivantes). |
| L'API s'arrête avec « JWT_SECRET manquant » | Ajouter `JWT_SECRET` dans `taskflow-api/.env` (étape 4). |
| « Identifiants invalides » avec un compte de test | Base recréée sans hacher les mots de passe : lancer `node scripts/hacher-mots-de-passe.js` (voir [Comptes de test](#comptes-de-test)). |
| Trouver l'IP du PC | `ipconfig` → ligne « Adresse IPv4 » de la carte **Wi-Fi**. |
| Le téléphone ne joint pas le PC | Autoriser **Node.js** dans le pare-feu Windows (réseaux privés **et** publics). |
| Réseau d'école / public qui isole les appareils | Activer le **partage de connexion** du téléphone et y connecter le PC, puis relancer `npx expo start`. |
| `npx expo start --tunnel` | À éviter : l'IP détectée devient celle du tunnel et l'API devient injoignable. |
| Erreur de connexion MySQL au démarrage de l'API | MySQL n'est pas démarré dans XAMPP, ou la base `taskflow` n'existe pas (étape 3). |
| Accents illisibles dans les données | Réimporter les scripts avec `--default-character-set=utf8mb4`. |

## Infos

Pour switch de A finir/Terminé dans le TP2, cliquer sur le libellé car c'est un bouton (le reste de la carte mène aux détails)
