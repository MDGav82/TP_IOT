import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View, SafeAreaView, Pressable, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getProfil, getTaches } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { COULEURS } from '../styles/couleurs';

// « Camille Martin » -> « CM »
function initiales(nom) {
  return (nom || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((mot) => mot[0].toUpperCase())
    .join('') || '?';
}

export default function ProfilScreen() {
  // Utilisateur reçu à la connexion ; après un redémarrage de l'app il est relu via GET /api/profil
  const { utilisateur: utilisateurSession, deconnexion } = useAuth();
  const [profil, setProfil] = useState(utilisateurSession);
  const [taches, setTaches] = useState([]);
  const [deconnexionEnCours, setDeconnexionEnCours] = useState(false);
  
  // Profil et statistiques rechargés depuis l'API à chaque ouverture de l'onglet
  useFocusEffect(
    useCallback(() => {
      getProfil().then(setProfil).catch(() => {});
      getTaches().then(setTaches).catch(() => setTaches([]));
    }, [])
  );

  async function seDeconnecter() {
    setDeconnexionEnCours(true);
    // Supprime le token de SecureStore : App.js revient alors à l'écran de connexion
    await deconnexion();
  }

  const total = taches.length;
  const terminees = taches.filter((t) => t.terminee).length;

  return (
    <SafeAreaView style={styles.ecran}>
      <View style={styles.conteneur}>
        <View style={styles.contenuProfil}>
          <View style={styles.avatar}>
            <Text style={styles.texteAvatar}>{initiales(profil?.nom)}</Text>
          </View>

          {profil ? (
            <>
              <Text style={styles.nom}>{profil.nom}</Text>
              <Text style={styles.email}>{profil.email}</Text>
            </>
          ) : (
            <ActivityIndicator color={COULEURS.primaire} />
          )}

          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statNombre}>{total}</Text>
              <Text style={styles.statLibelle}>tâches</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statNombre}>{terminees}</Text>
              <Text style={styles.statLibelle}>terminées</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statNombre}>{total - terminees}</Text>
              <Text style={styles.statLibelle}>en cours</Text>
            </View>
          </View>
        </View>

        <Pressable
          style={[styles.boutonDeconnexion, deconnexionEnCours && styles.boutonDesactive]}
          onPress={seDeconnecter}
          disabled={deconnexionEnCours}
        >
          <Text style={styles.boutonDeconnexionTexte}>Se déconnecter</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: COULEURS.blanc },
  conteneur: { flex: 1, backgroundColor: COULEURS.blanc, padding: 20 },
  contenuProfil: { alignItems: 'center', marginTop: 30 },
  avatar: {
    width: 90, height: 90, borderRadius: 45, backgroundColor: '#6BCBEE',
    justifyContent: 'center', alignItems: 'center', marginBottom: 16,
  },
  texteAvatar: { fontSize: 32, fontWeight: 'bold', color: COULEURS.texte },
  nom: { fontSize: 22, fontWeight: 'bold', color: COULEURS.texte, marginBottom: 4 },
  email: { fontSize: 15, color: COULEURS.muted },
  stats: {
    flexDirection: 'row', alignSelf: 'stretch', justifyContent: 'space-around',
    marginTop: 30, paddingVertical: 16, borderRadius: 12, backgroundColor: COULEURS.fond,
  },
  stat: { alignItems: 'center' },
  statNombre: { fontSize: 22, fontWeight: 'bold', color: COULEURS.primaire },
  statLibelle: { fontSize: 13, color: COULEURS.muted, marginTop: 2 },
  boutonDeconnexion: {
    marginTop: 'auto', backgroundColor: COULEURS.danger, borderRadius: 8,
    padding: 15, alignItems: 'center', minHeight: 52, justifyContent: 'center',
  },
  boutonDesactive: { opacity: 0.6 },
  boutonDeconnexionTexte: { color: COULEURS.blanc, fontSize: 16, fontWeight: 'bold' },
});
