import React, { useEffect, useState } from 'react';
import {
  StyleSheet, Text, View, Pressable, SafeAreaView, ActivityIndicator, Alert,
} from 'react-native';
import { getTache, modifierTache, messageErreur } from '../services/api';
import { COULEURS } from '../styles/couleurs';

export default function DetailScreen({ route, navigation }) {
  const { id, titre, categorie, terminee } = route.params || {};

  // Affiche tout de suite les infos reçues de l'accueil,
  // puis les remplace par la version à jour lue dans l'API.
  const [tache, setTache] = useState({ id, titre, categorie, terminee: Boolean(terminee) });
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    getTache(id)
      .then(setTache)
      .catch((e) => Alert.alert('Erreur', messageErreur(e)));
  }, [id]);

  const basculer = async () => {
    const nouvelEtat = !tache.terminee;
    setEnvoi(true);
    try {
      await modifierTache(id, { terminee: nouvelEtat });
      setTache((t) => ({ ...t, terminee: nouvelEtat })); // -> MAJ l'affichage
    } catch (e) {
      Alert.alert('Échec de la modification', messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.titreTache}>{tache.titre || 'Titre'}</Text>
          <Text style={styles.info}>Catégorie : {tache.categorie || 'Sans catégorie'}</Text>
          <Text style={[styles.statut, tache.terminee ? styles.statutTerminee : styles.statutAFaire]}>
            {tache.terminee ? '✓ Terminée' : '○ À faire'}
          </Text>

          <Pressable
            style={[styles.button, envoi && styles.buttonDesactive]}
            onPress={basculer}
            disabled={envoi}
          >
            {envoi ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                {tache.terminee ? 'Marquer à faire' : 'Marquer terminée'}
              </Text>
            )}
          </Pressable>
          <Pressable onPress={() => navigation.goBack()} style={styles.retourContainer}>
            <Text style={styles.retourText}>Retour</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COULEURS.fond },
  container: { padding: 20 },
  card: { backgroundColor: '#FFFFFF', padding: 24, borderRadius: 12, borderWidth: 1, borderColor: '#EFEFEF' },
  titreTache: { fontSize: 20, fontWeight: 'bold', color: COULEURS.texte, marginBottom: 8 },
  info: { fontSize: 14, color: COULEURS.texte, marginBottom: 12 },
  statut: { fontSize: 15, fontWeight: '600', marginBottom: 20 },
  statutTerminee: { color: '#2E7D32' },
  statutAFaire: { color: '#EF6C00' },
  button: { backgroundColor: COULEURS.primaire, padding: 14, borderRadius: 8, alignItems: 'center', marginBottom: 16, minHeight: 50, justifyContent: 'center' },
  buttonDesactive: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  retourContainer: { alignItems: 'center' },
  retourText: { color: COULEURS.muted, fontSize: 14, fontWeight: '500' },
});