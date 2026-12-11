import axios from 'axios';
import Constants from 'expo-constants';

const IP_PAR_DEFAUT = '10.86.132.116';
const IP_LOCALE = Constants.expoConfig?.hostUri?.split(':')[0] || IP_PAR_DEFAUT;

export const SERVEUR_URL = `http://${IP_LOCALE}:3000`;
export const API_URL = `${SERVEUR_URL}/api`;
export const WS_URL = `ws://${IP_LOCALE}:3000`; // même serveur que l'API

// Identifiant de cet appareil (le temps d'une session) : le serveur le renvoie dans
// chaque événement temps réel, ce qui permet de reconnaître ses propres modifications
export const CLIENT_ID = `app-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// photo_url est stocké en relatif ("/uploads/x.jpg") -> URL complète pour <Image>
export function urlPhoto(photoUrl) {
  return photoUrl ? `${SERVEUR_URL}${photoUrl}` : null;
}

// Instance axios
const api = axios.create({
  baseURL: API_URL,
  timeout: 5000,
  headers: { 'Content-Type': 'application/json', 'X-Client-Id': CLIENT_ID },
});

// Token de la session en cours, tenu à jour par AuthContext (lu une seule fois dans
// SecureStore au démarrage, plutôt qu'à chaque requête)
let tokenCourant = null;
let surSessionExpiree = null;

export function definirToken(token) {
  tokenCourant = token;
}

export function definirSurSessionExpiree(callback) {
  surSessionExpiree = callback;
}

// Intercepteur de requête : ajoute "Authorization: Bearer <token>" à chaque appel
api.interceptors.request.use((config) => {
  if (tokenCourant) {
    config.headers.Authorization = `Bearer ${tokenCourant}`;
  }
  return config;
});

// Intercepteur de réponse : un 401 sur une requête qui portait un token veut dire
// que le token n'est plus valable (expiré après 7 jours, compte supprimé…) -> déconnexion.
// Un 401 sans token (mauvais mot de passe à la connexion) est laissé à l'écran concerné.
api.interceptors.response.use(
  (reponse) => reponse,
  (erreur) => {
    if (erreur.response?.status === 401 && erreur.config?.headers?.Authorization) {
      surSessionExpiree?.();
    }
    return Promise.reject(erreur);
  },
);

// WebSocket : le navigateur ne permet pas d'en-tête Authorization, le token passe dans l'URL
export function urlTempsReel(token) {
  return `${WS_URL}?token=${encodeURIComponent(token)}`;
}

// POST /inscription : renvoie { token, utilisateur }
export async function inscription(nom, email, motDePasse) {
  const { data } = await api.post('/inscription', { nom, email, mot_de_passe: motDePasse });
  return data;
}

// POST /connexion : renvoie { token, utilisateur }
export async function connexion(email, motDePasse) {
  const { data } = await api.post('/connexion', { email, mot_de_passe: motDePasse });
  return data;
}

// GET /profil : { id, nom, email } de l'utilisateur connecté
export async function getProfil() {
  const { data } = await api.get('/profil');
  return data;
}

// MySQL renvoie terminee sous forme 0 / 1 -> convertit en booléen
// DECIMAL (latitude / longitude) arrive en texte -> converti en nombre
// (exportée : sert aussi aux tâches reçues par WebSocket)
export function normaliserTache(tache) {
  return {
    ...tache,
    terminee: Boolean(tache.terminee),
    latitude: tache.latitude == null ? null : Number(tache.latitude),
    longitude: tache.longitude == null ? null : Number(tache.longitude),
  };
}

// GET /taches : liste des tâches de l'utilisateur connecté
export async function getTaches() {
  const reponse = await api.get('/taches');
  return reponse.data.map(normaliserTache);
}

// GET /taches/:id : une seule tâche (utile pour l'écran Détail)
export async function getTache(id) {
  const reponse = await api.get(`/taches/${id}`);
  return normaliserTache(reponse.data);
}

// GET /categories : catégories proposées dans le formulaire d'ajout
export async function getCategories() {
  const reponse = await api.get('/categories');
  return reponse.data;
}

// POST /taches : crée une tâche pour l'utilisateur connecté ({ titre, categorie_id, latitude?, longitude?, adresse?, date_echeance? })
// Renvoie la tâche complète créée
export async function creerTache(tache) {
  const reponse = await api.post('/taches', tache);
  return normaliserTache(reponse.data);
}

// PUT /taches/:id : modifie une tâche (ex. { terminee: true } ou { latitude, longitude, adresse })
// Renvoie la tâche complète à jour
export async function modifierTache(id, modifications) {
  const reponse = await api.put(`/taches/${id}`, modifications);
  return normaliserTache(reponse.data);
}

// DELETE /taches/:id : supprime une tâche
export async function supprimerTache(id) {
  const reponse = await api.delete(`/taches/${id}`);
  return reponse.data;
}

// POST /taches/:id/photo : envoie la photo en multipart/form-data (champ "photo")
// Renvoie le photo_url enregistré par le serveur
export async function envoyerPhoto(tacheId, photo) {
  const donnees = new FormData();
  donnees.append('photo', { uri: photo.uri, name: 'photo.jpg', type: 'image/jpeg' });
  const { data } = await api.post(`/taches/${tacheId}/photo`, donnees, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 30000, // un envoi d'image prend plus de 5 s sur un réseau lent
  });
  return data.photo_url;
}

// Transforme une erreur axios en message lisible pour l'utilisateur
export function messageErreur(erreur) {
  if (erreur.response) {
    // code d'erreur renvoyé par le serveur
    return erreur.response.data?.message || `Erreur ${erreur.response.status}`;
  }
  // Cas ou on a pas de réponse du tout
  return "Impossible de joindre le serveur. Vérifiez votre connexion et l'adresse de l'API.";
}