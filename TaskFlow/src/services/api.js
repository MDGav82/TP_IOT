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

// GET /taches : liste de toutes les tâches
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

// POST /taches : crée une tâche ({ titre, categorie_id, utilisateur_id, latitude?, longitude?, adresse?, date_echeance? })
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