import axios from 'axios';

// (Pas de localhost sur téléphone)
const IP_LOCALE = '192.168.0.102';

export const API_URL = `http://${IP_LOCALE}:3000/api`;

// Instance axios
const api = axios.create({
  baseURL: API_URL,
  timeout: 5000,
  headers: { 'Content-Type': 'application/json' },
});

// MySQL renvoie terminee sous forme 0 / 1 -> convertit en booléen
function normaliserTache(tache) {
  return { ...tache, terminee: Boolean(tache.terminee) };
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

// POST /taches : crée une tâche ({ titre, categorie_id, utilisateur_id })
export async function creerTache(tache) {
  const reponse = await api.post('/taches', tache);
  return reponse.data;
}

// PUT /taches/:id : modifie une tâche (ex. { terminee: true })
export async function modifierTache(id, modifications) {
  const reponse = await api.put(`/taches/${id}`, modifications);
  return reponse.data;
}

// DELETE /taches/:id : supprime une tâche
export async function supprimerTache(id) {
  const reponse = await api.delete(`/taches/${id}`);
  return reponse.data;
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