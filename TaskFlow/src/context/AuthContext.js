import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { lireToken, enregistrerToken, supprimerToken } from '../services/auth';
import { annulerTousLesRappels } from '../services/notifications';
import {
  definirToken, definirSurSessionExpiree, connexion as apiConnexion, inscription as apiInscription,
} from '../services/api';

const AuthContext = createContext(null);

// Session partagée par toute l'app : token, utilisateur connecté, connexion / déconnexion.
// Changer le token fait basculer App.js entre les écrans de connexion et l'application.
export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [utilisateur, setUtilisateur] = useState(null);
  const [chargement, setChargement] = useState(true); // lecture du token au démarrage

  // Au démarrage : un token déjà enregistré = l'utilisateur reste connecté
  useEffect(() => {
    lireToken()
      .then((tokenEnregistre) => {
        definirToken(tokenEnregistre);
        setToken(tokenEnregistre);
      })
      .catch(() => {}) // stockage illisible : on repasse par l'écran de connexion
      .finally(() => setChargement(false));
  }, []);

  const ouvrirSession = useCallback(async (reponse) => {
    await enregistrerToken(reponse.token);
    definirToken(reponse.token); // avant setToken : les premiers appels de l'app l'utiliseront
    setUtilisateur(reponse.utilisateur);
    setToken(reponse.token);
  }, []);

  const connexion = useCallback(
    async (email, motDePasse) => ouvrirSession(await apiConnexion(email, motDePasse)),
    [ouvrirSession],
  );

  const inscription = useCallback(
    async (nom, email, motDePasse) => ouvrirSession(await apiInscription(nom, email, motDePasse)),
    [ouvrirSession],
  );

  const deconnexion = useCallback(async () => {
    definirToken(null);
    setUtilisateur(null);
    setToken(null);
    await supprimerToken().catch(() => {});
    await annulerTousLesRappels().catch(() => {}); // rappels propres à cet utilisateur
  }, []);

  // Token refusé par l'API (expiré, modifié…) : retour automatique à l'écran de connexion
  useEffect(() => {
    definirSurSessionExpiree(deconnexion);
    return () => definirSurSessionExpiree(null);
  }, [deconnexion]);

  const valeur = useMemo(
    () => ({ token, utilisateur, chargement, connexion, inscription, deconnexion }),
    [token, utilisateur, chargement, connexion, inscription, deconnexion],
  );

  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
