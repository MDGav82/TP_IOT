import * as SecureStore from 'expo-secure-store';

// Le token JWT est rangé dans le stockage chiffré du système
// (Keystore sur Android, Keychain sur iOS), pas en clair comme avec AsyncStorage
const CLE_TOKEN = 'token';

export function lireToken() {
  return SecureStore.getItemAsync(CLE_TOKEN);
}

export function enregistrerToken(token) {
  return SecureStore.setItemAsync(CLE_TOKEN, token);
}

export function supprimerToken() {
  return SecureStore.deleteItemAsync(CLE_TOKEN);
}

// Mêmes règles que l'API (taskflow-api/routes/auth.js) : on prévient l'utilisateur
// avant l'envoi, le serveur reste le seul juge
export const EMAIL_VALIDE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MOT_DE_PASSE_VALIDE = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
