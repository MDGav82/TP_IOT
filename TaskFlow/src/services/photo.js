import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { demanderPermissionCamera } from './permissions';

const LARGEUR_MAX = 1280;
const OPTIONS_PICKER = { mediaTypes: ['images'], quality: 0.7 };

// Redimensionne à 1280 px de large (sans agrandir une petite image) et recompresse en JPEG
async function compresser(image) {
  const contexte = ImageManipulator.manipulate(image.uri);
  if (image.width > LARGEUR_MAX) {
    contexte.resize({ width: LARGEUR_MAX }); // hauteur calculée pour garder les proportions
  }
  const rendu = await contexte.renderAsync();
  return rendu.saveAsync({ compress: 0.7, format: SaveFormat.JPEG });
}

// source : 'camera' ou 'galerie'. Renvoie { uri, width, height } ou null si annulé / refusé.
export async function choisirPhoto(source) {
  let resultat;
  if (source === 'camera') {
    if (!(await demanderPermissionCamera())) return null;
    resultat = await ImagePicker.launchCameraAsync(OPTIONS_PICKER);
  } else {
    resultat = await ImagePicker.launchImageLibraryAsync(OPTIONS_PICKER);
  }

  if (resultat.canceled) return null;
  return compresser(resultat.assets[0]);
}
