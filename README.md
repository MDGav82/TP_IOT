# TPs IOT — TaskFlow

Application mobile de gestion de tâches (Expo / React Native) reliée à une API Express et une base MySQL.

```
TP_IOT/
├── TaskFlow/       → application mobile (Expo)
├── taskflow-api/   → API REST Express (port 3000)
└── database/       → scripts SQL (schéma + données de test)
```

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

Déjà cloné ? Mettre à jour avec `git pull`.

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

### 4. Lancer l'API

```bash
cd taskflow-api
npm install          # la première fois seulement
cp .env.example .env # la première fois seulement
npm start
```

Le fichier `.env` contient la connexion à la base. Les valeurs par défaut conviennent à XAMPP (utilisateur `root`, sans mot de passe) :

```
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=taskflow
```

Le terminal doit afficher :

```
API TaskFlow démarrée sur http://localhost:3000
WebSocket prêt sur ws://localhost:3000
```

Vérification dans le navigateur du PC : <http://localhost:3000/api/taches> renvoie la liste en JSON.

Temps réel sans second téléphone : `node tests/clients.js` (dans `taskflow-api/`) simule deux appareils connectés et affiche les événements reçus à chaque création / modification / suppression.

> Laisser ce terminal ouvert pendant toute l'utilisation de l'application.

### 5. Lancer l'application

Dans un **deuxième terminal** :

```bash
cd TaskFlow
npm install          # la première fois seulement
npx expo start
```

Scanner le QR code affiché avec **Expo Go** (Android) ou l'appareil photo (iOS).

L'adresse de l'API est **détectée automatiquement** : l'application réutilise l'IP du PC qui lance Expo (voir `TaskFlow/src/services/api.js`). Rien à modifier en changeant de réseau (maison, école…).

## Dépannage

| Problème | Solution |
|---|---|
| « Impossible de joindre le serveur » dans l'app | Vérifier que l'API tourne (étape 4). Ouvrir `http://<IP-du-PC>:3000/api/taches` dans le navigateur **du téléphone** : si la page ne charge pas, c'est un problème réseau (lignes suivantes). |
| Trouver l'IP du PC | `ipconfig` → ligne « Adresse IPv4 » de la carte **Wi-Fi**. |
| Le téléphone ne joint pas le PC | Autoriser **Node.js** dans le pare-feu Windows (réseaux privés **et** publics). |
| Réseau d'école / public qui isole les appareils | Activer le **partage de connexion** du téléphone et y connecter le PC, puis relancer `npx expo start`. |
| `npx expo start --tunnel` | À éviter : l'IP détectée devient celle du tunnel et l'API devient injoignable. |
| Erreur de connexion MySQL au démarrage de l'API | MySQL n'est pas démarré dans XAMPP, ou la base `taskflow` n'existe pas (étape 3). |
| Accents illisibles dans les données | Réimporter les scripts avec `--default-character-set=utf8mb4`. |

## Infos

Pour switch de A finir/Terminé dans le TP2, cliquer sur le libellé car c'est un bouton (le reste de la carte mène aux détails)
