# TaskFlow — application mobile

Application de gestion de tâches pour Android et iOS : chaque utilisateur se connecte à son compte, organise ses tâches (catégorie, lieu, échéance, photo), reçoit un rappel avant l'échéance et voit ses modifications se synchroniser en temps réel entre ses appareils.

**Stack :** Expo SDK 58 · React Native 0.88 · React 19 · React Navigation 7 · axios · expo-secure-store · expo-location · expo-image-picker · expo-notifications · expo-sensors

L'application s'appuie sur l'API [`taskflow-api`](../taskflow-api/README.md), qui doit tourner sur le même réseau Wi-Fi.

## Lancement

```bash
npm install
npx expo start      # puis scanner le QR code avec Expo Go
```

L'adresse de l'API est **détectée automatiquement** : l'app reprend l'IP du PC qui lance Expo (`Constants.expoConfig.hostUri`, voir `src/services/api.js`) et appelle `http://<IP>:3000`. Ne pas utiliser `--tunnel` : l'IP détectée deviendrait celle du tunnel.

Étapes complètes (base de données, API, dépannage réseau) et comptes de test : [README racine](../README.md).

## Fonctionnalités

| Écran | Ce qu'on peut faire |
|---|---|
| **Connexion / Inscription** | Se connecter ou créer un compte ; règles du mot de passe vérifiées pendant la saisie ; la session reste ouverte après redémarrage de l'app |
| **Accueil** | Liste des tâches de l'utilisateur ; cocher « terminée » ; supprimer (avec confirmation) ; **secouer le téléphone** pour rafraîchir ; bandeau d'état du temps réel |
| **Nouvelle tâche** | Titre, catégorie, **lieu actuel** (GPS + adresse), **échéance** avec **rappel** 1 h avant |
| **Détail** | Statut, catégorie, échéance ; lieu sur un plan et **distance** depuis la position actuelle ; **photo** prise avec l'appareil photo ou choisie dans la galerie |
| **Profil** | Nom, email, statistiques (tâches, terminées, en cours) ; **déconnexion** |

Toucher la notification d'un rappel ouvre directement le détail de la tâche.

## Architecture

```
TaskFlow/
├── App.js                        ErrorBoundary > AuthProvider > navigation (connexion ou application)
└── src/
    ├── app/index.tsx             point d'entrée expo-router : affiche <App />
    ├── context/AuthContext.js    session : token, utilisateur, connexion(), inscription(), deconnexion()
    ├── navigation/
    │   ├── AuthNavigator.js      pile Connexion → Inscription (non connecté)
    │   ├── AppNavigator.js       onglets Tâches / Profil (connecté)
    │   └── AccueilStack.js       pile Accueil → Nouvelle tâche → Détail
    ├── screens/                  un fichier par écran
    ├── components/
    │   ├── TacheCard.js          carte d'une tâche dans la liste
    │   └── ErrorBoundary.js      écran de repli en cas d'erreur de rendu
    ├── services/                 accès aux ressources (aucun affichage)
    │   ├── api.js                instance axios, intercepteurs, appels à l'API
    │   ├── auth.js               stockage du token dans SecureStore
    │   ├── notifications.js      programmation / annulation des rappels
    │   ├── localisation.js       position + adresse
    │   ├── permissions.js        demandes de permission (position)
    │   └── photo.js              appareil photo / galerie + compression
    ├── hooks/
    │   ├── useTempsReel.js       WebSocket avec reconnexion progressive (1 s → 30 s)
    │   ├── useSecousse.js        détection de secousse (accéléromètre)
    │   └── useOuvertureNotification.js
    ├── utils/                    dates (format MySQL ↔ Date), distance (haversine)
    └── styles/couleurs.js        palette commune
```

### Authentification

1. À la connexion ou à l'inscription, l'API renvoie un **JWT**, rangé dans **SecureStore** (Keystore Android / Keychain iOS, chiffré), pas dans AsyncStorage.
2. Au démarrage, `App.js` lit ce token : présent → onglets de l'application, absent → écran de connexion.
3. Un **intercepteur de requête axios** ajoute `Authorization: Bearer <token>` à chaque appel ; le WebSocket passe le token dans son URL.
4. Un **intercepteur de réponse** déconnecte automatiquement si l'API répond 401 à une requête authentifiée (token expiré).
5. La déconnexion supprime le token et **annule les rappels programmés**, pour qu'un autre utilisateur du téléphone ne les reçoive pas.

### Temps réel

L'accueil ouvre une connexion WebSocket vers l'API. Chaque création, modification ou suppression faite sur un autre appareil du même utilisateur met la liste à jour sans rechargement. Les événements provenant de l'appareil lui-même (reconnus grâce à l'en-tête `X-Client-Id`) sont ignorés.

### Gestion des erreurs

- États **chargement / erreur / succès** sur les écrans qui appellent l'API, avec bouton « Réessayer ».
- Messages d'erreur de l'API affichés tels quels (« Identifiants invalides », « Tâche introuvable »…).
- **ErrorBoundary** autour de toute l'application : une erreur de rendu affiche un écran de repli au lieu de planter.

## Permissions demandées

Toutes sont demandées au moment où la fonctionnalité est utilisée, jamais au lancement :

| Permission | Utilisée pour |
|---|---|
| Position | Associer le lieu actuel à une tâche ; calculer la distance |
| Appareil photo / photos | Joindre une photo à une tâche |
| Notifications | Rappel avant l'échéance |

## Limites connues

- Testée avec **Expo Go** sur Android uniquement ; pas de build autonome (APK) ni de publication sur les stores.
- Nécessite que le téléphone et le PC soient sur le **même réseau** ; l'API n'est pas déployée en ligne.
- Pas de mode hors ligne : sans réseau, la liste ne s'affiche pas (message d'erreur + Réessayer).
- Le lieu est affiché sur un **plan factice** (pas de carte réelle, qui demanderait une clé d'API).
- La description et l'échéance d'une tâche ne sont pas modifiables après création.
- Pas de « mot de passe oublié » ni de modification du profil.

## Vérifications

```bash
npx expo lint                              # ESLint
npx expo export --platform android         # vérifie que le bundle compile
```
