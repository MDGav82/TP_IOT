# TaskFlow API

API REST de l'application mobile **TaskFlow** : comptes utilisateurs, tâches (avec lieu, échéance et photo) et notifications temps réel par WebSocket. Chaque utilisateur ne voit et ne modifie que ses propres tâches.

**Stack :** Node.js · Express 5 · MySQL / MariaDB (mysql2) · bcrypt · JSON Web Token · multer · ws

## Installation

Prérequis : Node.js 18+ et une base MySQL `taskflow` créée avec les scripts de `../database` (voir le [README racine](../README.md), étape 3).

```bash
npm install
cp .env.example .env    # puis remplacer JWT_SECRET (voir ci-dessous)
npm start               # ou npm run dev (redémarre à chaque modification, nodemon)
```

### Variables d'environnement (`.env`)

| Variable | Rôle | Défaut XAMPP |
|---|---|---|
| `PORT` | Port HTTP **et** WebSocket | `3000` |
| `DB_HOST`, `DB_PORT` | Serveur MySQL | `localhost`, `3306` |
| `DB_USER`, `DB_PASSWORD` | Identifiants MySQL | `root`, *(vide)* |
| `DB_NAME` | Base de données | `taskflow` |
| `JWT_SECRET` | Clé de signature des tokens : **obligatoire**, l'API refuse de démarrer sans | — |
| `JWT_EXPIRATION` | Durée de validité d'un token | `7d` |

Générer un secret aléatoire :

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Le fichier `.env` n'est **jamais versionné** (`.gitignore`) ; seul `.env.example` l'est.

### Après une base recréée

`data.sql` insère les utilisateurs de démonstration avec des mots de passe en clair. Les hacher une fois (le script ignore ceux déjà hachés) :

```bash
node scripts/hacher-mots-de-passe.js
```

Comptes de test : voir le [README racine](../README.md#comptes-de-test).

## Routes

Toutes les routes sont préfixées par `/api`. 🔒 = en-tête `Authorization: Bearer <token>` obligatoire, sinon **401**.

### Authentification

| Méthode | Route | Corps | Réponse |
|---|---|---|---|
| POST | `/inscription` | `{ nom, email, mot_de_passe }` | **201** `{ token, utilisateur }` · 400 champ invalide · 409 email déjà utilisé |
| POST | `/connexion` | `{ email, mot_de_passe }` | **200** `{ token, utilisateur }` · 401 « Identifiants invalides » |
| GET 🔒 | `/profil` | — | **200** `{ id, nom, email }` |

Mot de passe : 8 caractères minimum, dont une majuscule et un chiffre.

### Tâches (toutes 🔒, limitées à l'utilisateur du token)

| Méthode | Route | Corps | Réponse |
|---|---|---|---|
| GET | `/taches` | — | **200** liste des tâches de l'utilisateur |
| GET | `/taches/:id` | — | **200** la tâche · 404 |
| POST | `/taches` | `{ titre, description?, categorie_id?, latitude?, longitude?, adresse?, date_echeance? }` | **201** la tâche créée · 400 |
| PUT | `/taches/:id` | un ou plusieurs de `{ titre, terminee, categorie_id, latitude, longitude, adresse }` | **200** la tâche à jour · 400 · 404 |
| DELETE | `/taches/:id` | — | **200** `{ message }` · 404 |
| POST | `/taches/:id/photo` | `multipart/form-data`, champ `photo` (image, 5 Mo max) | **201** `{ photo_url, taille }` · 400 · 404 · 413 |

L'utilisateur d'une tâche est **toujours** celui du token : un `utilisateur_id` envoyé dans le corps est ignoré. Une tâche d'un autre utilisateur répond **404** (et non 403), pour ne pas révéler qu'elle existe.

### Divers

| Méthode | Route | Réponse |
|---|---|---|
| GET | `/categories` | **200** liste des catégories (données communes, sans authentification) |
| GET | `/uploads/<fichier>` | la photo (fichier statique) |

### Exemple

```bash
# Connexion -> token
curl -X POST http://localhost:3000/api/connexion -H "Content-Type: application/json" --data-binary "@tests/connexion.json"

# Appel authentifié
curl http://localhost:3000/api/taches -H "Authorization: Bearer <token>"
```

Sous PowerShell, écrire `curl.exe`. Des corps JSON prêts à l'emploi sont dans `tests/`.

## Temps réel (WebSocket)

Même port que l'API : `ws://<hôte>:3000?token=<token>`. Un token absent ou invalide ferme la connexion avec le code **4001**.

À chaque création, modification ou suppression, le serveur envoie `{ type, tache, origine }` (`type` : `tache_creee`, `tache_modifiee`, `tache_supprimee`) **aux seuls appareils du propriétaire de la tâche**. `origine` reprend l'en-tête `X-Client-Id` de la requête, ce qui permet à l'appareil auteur d'ignorer son propre événement. Un ping toutes les 30 s coupe les connexions mortes.

Test sans téléphone : `node tests/clients.js` connecte deux utilisateurs et un client sans token, puis affiche ce que chacun reçoit.

## Structure

```
taskflow-api/
├── server.js                 démarrage : Express, routes, erreurs, serveur HTTP + WebSocket
├── db.js                     pool de connexions MySQL
├── temps-reel.js             serveur WebSocket : authentification, diffusion par utilisateur
├── upload.js                 configuration multer (dossier uploads/, 5 Mo, images seulement)
├── middlewares/auth.js       verifierToken : contrôle du JWT, req.utilisateurId
├── routes/
│   ├── auth.js               inscription, connexion, profil
│   ├── taches.js             CRUD des tâches + photo
│   └── categories.js         liste des catégories
├── scripts/hacher-mots-de-passe.js
├── tests/                    corps JSON pour curl / Postman, clients.js (test temps réel)
└── uploads/                  photos reçues (non versionné)
```

## Sécurité

- Mots de passe hachés avec **bcrypt** (coût 10), jamais stockés ni renvoyés en clair.
- Même message « Identifiants invalides » que l'email soit inconnu ou le mot de passe faux.
- Token JWT signé (`{ id, email }`, 7 jours) ; toutes les requêtes SQL des tâches filtrent sur `utilisateur_id`.
- Requêtes SQL paramétrées (`?`) : pas d'injection SQL.
- Uploads limités aux images de 5 Mo, renommés côté serveur.

## Limites connues

- **Photos publiques** : `/uploads` est servi sans authentification ; une URL de photo connue reste accessible à tous.
- **Pas de révocation de token** : une déconnexion supprime le token sur le téléphone, mais un token copié reste valable jusqu'à son expiration.
- **Pas de limitation du nombre d'essais** de connexion (force brute possible) ni de HTTPS : à ajouter avant toute mise en ligne.
- CORS ouvert à toutes les origines (`*`), adapté au développement uniquement.
- `PUT /taches/:id` ne modifie pas `description` ni `date_echeance`.
