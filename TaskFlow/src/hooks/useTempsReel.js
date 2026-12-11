import { useEffect, useRef, useState } from 'react';
import { urlTempsReel } from '../services/api';
import { useAuth } from '../context/AuthContext';

const DELAI_INITIAL_MS = 1000;
const DELAI_MAX_MS = 30000;
const TOKEN_REFUSE = 4001; // code de fermeture envoyé par le serveur (temps-reel.js)

// Connexion WebSocket à l'API avec reconnexion progressive : 1 s, 2 s, 4 s, 8 s… plafonné à 30 s.
// onEvenement(evenement) est appelé pour chaque message reçu ({ type, tache, origine }).
// onConnexion() est appelé à chaque (re)connexion réussie.
// Renvoie { connecte } pour afficher l'état de la connexion.
export function useTempsReel(onEvenement, onConnexion) {
  const { token } = useAuth();
  const [connecte, setConnecte] = useState(false);

  // Dernières versions des callbacks, sans relancer la connexion quand ils changent
  const onEvenementRef = useRef(onEvenement);
  const onConnexionRef = useRef(onConnexion);
  useEffect(() => {
    onEvenementRef.current = onEvenement;
    onConnexionRef.current = onConnexion;
  }, [onEvenement, onConnexion]);

  useEffect(() => {
    if (!token) return undefined; // pas connecté : pas de temps réel

    let ws = null;
    let tentatives = 0;
    let minuteur = null;
    let arrete = false; // démontage : on ne se reconnecte plus

    function connecter() {
      ws = new WebSocket(urlTempsReel(token));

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

      ws.onclose = (evenement) => {
        setConnecte(false);
        // token refusé : inutile de réessayer avec le même
        if (arrete || evenement.code === TOKEN_REFUSE) return;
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
  }, [token]); // nouveau token (autre utilisateur) -> nouvelle connexion

  return { connecte };
}
