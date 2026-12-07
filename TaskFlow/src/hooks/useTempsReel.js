import { useEffect, useRef, useState } from 'react';
import { WS_URL } from '../services/api';

const DELAI_INITIAL_MS = 1000;
const DELAI_MAX_MS = 30000;

// Connexion WebSocket à l'API avec reconnexion progressive : 1 s, 2 s, 4 s, 8 s… plafonné à 30 s.
// onEvenement(evenement) est appelé pour chaque message reçu ({ type, tache, origine }).
// onConnexion() est appelé à chaque (re)connexion réussie.
// Renvoie { connecte } pour afficher l'état de la connexion.
export function useTempsReel(onEvenement, onConnexion) {
  const [connecte, setConnecte] = useState(false);

  // Dernières versions des callbacks, sans relancer la connexion quand ils changent
  const onEvenementRef = useRef(onEvenement);
  const onConnexionRef = useRef(onConnexion);
  useEffect(() => {
    onEvenementRef.current = onEvenement;
    onConnexionRef.current = onConnexion;
  }, [onEvenement, onConnexion]);

  useEffect(() => {
    let ws = null;
    let tentatives = 0;
    let minuteur = null;
    let arrete = false; // démontage : on ne se reconnecte plus

    function connecter() {
      ws = new WebSocket(WS_URL);

      ws.onopen = () => {
        tentatives = 0; // connexion réussie : le prochain délai repart de 1 s
        setConnecte(true);
        onConnexionRef.current?.();
      };

      ws.onmessage = (message) => {
        try {
          onEvenementRef.current?.(JSON.parse(message.data));
        } catch {
          // message illisible : ignoré
        }
      };

      ws.onerror = () => {
        // toujours suivi de onclose, qui gère la reconnexion
      };

      ws.onclose = () => {
        setConnecte(false);
        if (arrete) return;
        const delai = Math.min(DELAI_INITIAL_MS * 2 ** tentatives, DELAI_MAX_MS);
        tentatives += 1;
        minuteur = setTimeout(connecter, delai);
      };
    }

    connecter();

    return () => {
      arrete = true;
      clearTimeout(minuteur);
      ws?.close();
    };
  }, []);

  return { connecte };
}
