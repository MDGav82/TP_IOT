import { useEffect, useRef } from 'react';
import { Accelerometer } from 'expo-sensors';

const ANTI_REBOND_MS = 1000;

// Appelle onSecousse quand la norme de l'accélération dépasse le seuil (en g).
// Au repos la norme vaut ~1 g (gravité) : 1.8 g correspond à un vrai geste de secousse.
// actif = false coupe le capteur (ex. écran non visible) pour économiser la batterie.
export function useSecousse(onSecousse, seuil = 1.8, actif = true) {
  const derniere = useRef(0); // ref : mémorisée entre deux mesures sans provoquer de re-rendu

  useEffect(() => {
    if (!actif) return undefined;

    Accelerometer.setUpdateInterval(50); // 20 mesures par seconde
    const abonnement = Accelerometer.addListener(({ x, y, z }) => {
      const norme = Math.sqrt(x * x + y * y + z * z);
      if (norme > seuil && Date.now() - derniere.current > ANTI_REBOND_MS) {
        derniere.current = Date.now();
        onSecousse();
      }
    });

    return () => abonnement.remove(); // nettoyage : plus d'écoute du capteur après démontage
  }, [onSecousse, seuil, actif]);
}
