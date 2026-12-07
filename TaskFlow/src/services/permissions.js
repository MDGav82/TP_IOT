import { Alert, Linking } from 'react-native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';

// Demande la permission de position au moment où l'utilisateur en a besoin.
// Renvoie true si accordée ; sinon explique le refus et renvoie false (mode dégradé).
export async function demanderPermissionPosition() {
  const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();
  if (status === 'granted') return true;

  if (canAskAgain) {
    Alert.alert(
      'Position non autorisée',
      'Sans accès à votre position, la tâche sera enregistrée sans lieu.'
    );
  } else {
    // Refus définitif : le système ne réaffichera plus la demande, seuls les réglages le peuvent
    Alert.alert(
      'Position désactivée',
      "L'accès à la position a été refusé. Vous pouvez l'activer dans les réglages du téléphone.",
      [
        { text: 'Plus tard', style: 'cancel' },
        { text: 'Ouvrir les réglages', onPress: () => Linking.openSettings() },
      ]
    );
  }
  return false;
}

// Permission caméra, demandée au clic sur "Prendre".
// (La galerie n'en a pas besoin : le sélecteur système ne donne accès qu'à la photo choisie.)
export async function demanderPermissionCamera() {
  const { status, canAskAgain } = await ImagePicker.requestCameraPermissionsAsync();
  if (status === 'granted') return true;

  Alert.alert(
    'Appareil photo non autorisé',
    canAskAgain
      ? 'Vous pouvez toujours choisir une photo dans la galerie.'
      : "L'accès à l'appareil photo a été refusé. Activez-le dans les réglages, ou utilisez la galerie.",
    canAskAgain
      ? undefined
      : [
          { text: 'Plus tard', style: 'cancel' },
          { text: 'Ouvrir les réglages', onPress: () => Linking.openSettings() },
        ]
  );
  return false;
}

// Vérifie sans afficher de demande (pour un affichage facultatif, ex. la distance)
export async function positionDejaAutorisee() {
  const { status } = await Location.getForegroundPermissionsAsync();
  return status === 'granted';
}
