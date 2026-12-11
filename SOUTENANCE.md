# Soutenance TaskFlow — déroulé de la démonstration

Durée visée : **8 à 10 minutes** de démo. Répéter au moins une fois en entier, chronomètre en main.

## 1. Avant de commencer (10 min avant)

- [ ] XAMPP : **MySQL** démarré
- [ ] Remettre les données de démo à zéro (PowerShell, depuis `TP_IOT/database`) :
  ```powershell
  C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 -e "source demo.sql"
  ```
- [ ] API : `cd taskflow-api` puis `npm start` → « API TaskFlow démarrée… »
- [ ] App : `cd TaskFlow` puis `npx expo start` → scanner le QR code avec Expo Go
- [ ] Dans l'app : être **déconnecté** (Profil → Se déconnecter)
- [ ] Téléphone : Wi-Fi identique au PC, **son et notifications activés**, mode Ne pas déranger coupé, luminosité au maximum
- [ ] PC : un terminal prêt dans `taskflow-api` pour `node tests/clients.js`
- [ ] Ouvrir à l'avance dans VS Code : `middlewares/auth.js`, `routes/taches.js`, `TaskFlow/src/services/api.js`, `TaskFlow/App.js` (au cas où le jury demande le code)

Comptes : **Nabil** `nabil.rihani@taskflow.dev` / `motdepasse123` · **Camille** `camille@example.com` / `Secret123!`

## 2. Déroulé

| # | Action à l'écran | Ce qu'il faut dire |
|---|---|---|
| 1 | Présenter le projet en une phrase, puis l'architecture (app Expo ↔ API Express ↔ MySQL, + WebSocket) | Trois parties indépendantes, un README par partie |
| 2 | Connexion de Nabil avec un **mauvais mot de passe**, puis le bon | Mots de passe hachés avec **bcrypt** ; même message que l'email soit inconnu ou le mot de passe faux (on ne révèle pas quels comptes existent) ; l'API renvoie un **JWT**, rangé dans **SecureStore** (chiffré), pas AsyncStorage |
| 3 | Liste : **cocher** une tâche, puis **supprimer** une tâche (confirmation) | Un **intercepteur axios** ajoute `Authorization: Bearer <token>` à chaque requête ; confirmation `Alert.alert` avant toute suppression |
| 4 | Ouvrir « **Valider la maquette avec le client** » : adresse + **distance** | Lieu GPS enregistré avec la tâche ; distance calculée (formule de Haversine) ; permission de position demandée seulement à l'usage |
| 5 | Dans ce détail : **ajouter une photo** (appareil photo) | Image compressée (1280 px) puis envoyée en multipart ; limitée à 5 Mo et aux images côté serveur |
| 6 | **Ajouter** une tâche : titre, catégorie, lieu actuel, échéance **dans 1 h 05** | Rappel programmé 1 h avant l'échéance → la notification arrive ~5 min plus tard (continuer la démo en attendant) |
| 7 | Sur le PC : `node tests/clients.js`, puis modifier une tâche sur le téléphone | **Temps réel** par WebSocket authentifié : le serveur n'envoie l'événement qu'aux appareils du **propriétaire** de la tâche ; le client sans token est refusé (code 4001) |
| 8 | **Secouer** le téléphone | Accéléromètre : au-delà de 1,8 g, la liste se rafraîchit |
| 9 | Notification du rappel arrivée → la **toucher** | Ouvre directement le détail de la tâche |
| 10 | Profil (nom, email, statistiques) → **Se déconnecter** | Supprime le token **et annule les rappels** : le prochain utilisateur du téléphone ne reçoit pas ceux du précédent |
| 11 | Connexion de **Camille** → liste **vide** | Chaque requête SQL filtre sur `utilisateur_id` pris dans le token ; une tâche d'un autre utilisateur répond **404** (pas 403, pour ne pas révéler qu'elle existe) |
| 12 | Couper l'API (Ctrl+C) → « Impossible de joindre le serveur » → relancer → **Réessayer** | Chaque écran gère chargement / erreur / succès ; un **ErrorBoundary** entoure l'app contre les erreurs de rendu |
| 13 | Fermer complètement Expo Go et rouvrir | Toujours connectée : le token est relu dans SecureStore au démarrage |
| 14 | Conclure par les **limites** (section 4) | Montrer qu'on connaît les faiblesses de son projet |

## 3. Questions probables du jury

| Question | Réponse courte |
|---|---|
| Pourquoi un JWT plutôt qu'une session ? | API sans état : le serveur vérifie la signature, sans stocker de session ; adapté à une app mobile |
| Que contient le token ? | `{ id, email }` + date d'expiration (7 jours), **signés** avec `JWT_SECRET` : lisible mais pas modifiable |
| Pourquoi bcrypt ? | Hachage lent et salé : une base volée ne donne pas les mots de passe, et les attaques par force brute sont coûteuses |
| Pourquoi 404 et pas 403 ? | 403 confirmerait que la tâche existe chez quelqu'un d'autre |
| Que se passe-t-il quand le token expire ? | L'API répond 401 → l'intercepteur de réponse déconnecte et renvoie à l'écran de connexion |
| Pourquoi SecureStore et pas AsyncStorage ? | AsyncStorage est en clair ; SecureStore utilise le Keystore Android / Keychain iOS |
| Comment le WebSocket est-il protégé ? | Token passé dans l'URL de connexion, vérifié par le serveur ; diffusion filtrée par utilisateur |
| Pourquoi l'ErrorBoundary est un composant classe ? | `getDerivedStateFromError` / `componentDidCatch` n'ont pas d'équivalent en hook |
| Comment l'app trouve l'API ? | Elle reprend l'IP du PC qui lance Expo (`hostUri`) : rien à changer d'un réseau à l'autre |

## 4. Limites à citer

- Photos `/uploads` **publiques** (pas de token pour les afficher).
- Pas de **révocation** de token : un token copié reste valable jusqu'à son expiration.
- Pas de **HTTPS** ni de limitation des essais de connexion : indispensables avant une mise en ligne.
- Testée sur **Android avec Expo Go** uniquement ; pas de mode hors ligne ; API non déployée.
- Pistes : HTTPS + hébergement, refresh token, photos servies via une route authentifiée, build APK avec EAS.

## 5. Plan B si quelque chose casse

| Problème | Solution |
|---|---|
| Le téléphone ne joint pas l'API (réseau de l'école) | Partage de connexion du téléphone, y connecter le PC, relancer `npx expo start` |
| La notification n'arrive pas à temps | Passer à la suite et y revenir ; sinon l'expliquer sans attendre |
| Plus de connexion du tout | Montrer l'API avec `curl.exe` / Postman (`tests/*.json`) et `node tests/clients.js` sur le PC |
| Données abîmées pendant la démo | Relancer `demo.sql` (section 1) et se reconnecter |
| L'app plante | `r` dans le terminal Expo pour recharger l'app |
