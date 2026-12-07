import { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';

// Toucher une notification de rappel ouvre le détail de la tâche concernée.
// À utiliser dans un écran de l'onglet "Tâches" (AccueilStack).
export function useOuvertureNotification() {
  const navigation = useNavigation();

  useEffect(() => {
    const ouvrir = (reponse) => {
      const tacheId = reponse?.notification.request.content.data?.tacheId;
      if (!tacheId) return;
      navigation.navigate('TachesTab', { screen: 'Detail', params: { id: tacheId } });
    };

    // Cas 1 : l'app était fermée et a été lancée par le toucher de la notification
    Notifications.getLastNotificationResponseAsync().then((reponse) => {
      if (reponse) {
        ouvrir(reponse);
        Notifications.clearLastNotificationResponseAsync(); // ne pas la rouvrir au prochain montage
      }
    });

    // Cas 2 : l'app est ouverte ou en arrière-plan
    const abonnement = Notifications.addNotificationResponseReceivedListener(ouvrir);
    return () => abonnement.remove();
  }, [navigation]);
}
