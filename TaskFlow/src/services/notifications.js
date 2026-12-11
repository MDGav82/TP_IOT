import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { depuisMySQL } from '../utils/dates';

export const AVANCE_RAPPEL_MS = 60 * 60 * 1000; // 1 heure
const CLE_RAPPELS = 'rappels'; // AsyncStorage : { [tacheId]: identifiantNotification }

// Comportement quand une notification arrive alors que l'app est ouverte : on l'affiche quand même
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Canal Android "rappels" (obligatoire depuis Android 8 pour afficher une notification)
export async function initialiserNotifications() {
  if (Platform.OS !== 'android') return;
  try {
    await Notifications.setNotificationChannelAsync('rappels', {
      name: 'Rappels',
      description: "Rappels 1 h avant l'échéance des tâches",
      // eslint-disable-next-line import/namespace -- exporté via "export *", non suivi par la règle
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    });
  } catch (e) {
    // Expo Go (Android) : le canal est bien créé, mais la conversion de la réponse native
    // peut échouer (NullPointerException sur un champ null). On ne bloque pas les rappels pour ça.
    console.warn('Canal "rappels" : réponse native en erreur, canal créé quand même.', e?.message);
  }
}

// Permission demandée au moment où un rappel est réellement nécessaire.
// Android 13+ : la demande ne s'affiche que si un canal existe déjà -> on le crée d'abord.
export async function demanderPermissionNotifications() {
  await initialiserNotifications();
  const actuel = await Notifications.getPermissionsAsync();
  if (actuel.granted) return true;
  if (!actuel.canAskAgain) return false;
  const reponse = await Notifications.requestPermissionsAsync();
  return reponse.granted;
}

// Accepte une Date ou un texte MySQL "YYYY-MM-DD HH:MM:SS"
function versDate(valeur) {
  return valeur instanceof Date ? valeur : depuisMySQL(valeur);
}

// Heure du rappel (1 h avant l'échéance) si elle est encore à venir, sinon null
export function heureDuRappel(dateEcheance) {
  const echeance = versDate(dateEcheance);
  if (!echeance) return null;
  const rappel = new Date(echeance.getTime() - AVANCE_RAPPEL_MS);
  return rappel > new Date() ? rappel : null;
}

// Programme la notification locale. Renvoie son identifiant, ou null si l'heure est déjà passée.
export async function planifierRappel(tache) {
  const rappel = heureDuRappel(tache.date_echeance);
  if (!rappel) return null;
  return Notifications.scheduleNotificationAsync({
    content: {
      title: `⏰ Rappel : ${tache.titre}`,
      body: tache.categorie ? `Échéance dans 1 heure · catégorie ${tache.categorie}` : 'Échéance dans 1 heure',
      data: { tacheId: tache.id },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: rappel, channelId: 'rappels' },
  });
}

// --- Identifiants conservés dans AsyncStorage, pour pouvoir annuler plus tard ---

async function lireRappels() {
  try {
    return JSON.parse((await AsyncStorage.getItem(CLE_RAPPELS)) || '{}');
  } catch {
    return {};
  }
}

async function ecrireRappels(rappels) {
  await AsyncStorage.setItem(CLE_RAPPELS, JSON.stringify(rappels));
}

// Annule le rappel d'une tâche (terminée ou supprimée)
export async function annulerRappel(tacheId) {
  const rappels = await lireRappels();
  const identifiant = rappels[tacheId];
  if (!identifiant) return;
  await Notifications.cancelScheduledNotificationAsync(identifiant);
  delete rappels[tacheId];
  await ecrireRappels(rappels);
}

// Déconnexion : les rappels de l'utilisateur ne doivent pas sonner pour le suivant
// (l'app ne programme que des rappels de tâches, on peut donc tout annuler)
export async function annulerTousLesRappels() {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await AsyncStorage.removeItem(CLE_RAPPELS);
}

// Planifie et mémorise le rappel d'une tâche (remplace l'éventuel rappel existant).
// Renvoie true si un rappel est programmé.
export async function programmerRappel(tache) {
  await annulerRappel(tache.id);
  if (tache.terminee || !heureDuRappel(tache.date_echeance)) return false;
  if (!(await demanderPermissionNotifications())) return false;

  const identifiant = await planifierRappel(tache);
  if (!identifiant) return false;
  const rappels = await lireRappels();
  rappels[tache.id] = identifiant;
  await ecrireRappels(rappels);
  return true;
}

// Après une bascule terminée / à faire : terminée -> annule ; à faire -> reprogramme si l'échéance le permet
export async function mettreAJourRappel(tache) {
  if (tache.terminee) return annulerRappel(tache.id);
  return programmerRappel(tache);
}
