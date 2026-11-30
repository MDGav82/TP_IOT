import React, { useCallback, useState } from 'react';
import {
  StyleSheet, Text, View, FlatList, Pressable, SafeAreaView, ActivityIndicator, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import TacheCard from '../components/TacheCard';
import { getTaches, modifierTache, supprimerTache, messageErreur } from '../services/api';
import { COULEURS } from '../styles/couleurs';

export default function AccueilScreen({ navigation }) {
  
  // Les 3 états d'un appel réseau : chargement, erreur, succès (taches)
  const [taches, setTaches] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);

  const chargerTaches = useCallback(async () => {
    try {
      const donnees = await getTaches();
      setTaches(donnees);
      setErreur(null);
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setChargement(false);
    }
  }, []);

  // Recharge la liste chaque fois que l'écran redevient visible
  useFocusEffect(
    useCallback(() => {
      chargerTaches();
    }, [chargerTaches])
  );

  const reessayer = () => {
    setChargement(true);
    setErreur(null);
    chargerTaches();
  };

  const basculer = async (tache) => {
    try {
      await modifierTache(tache.id, { terminee: !tache.terminee });
      await chargerTaches();
    } catch (e) {
      Alert.alert('Erreur', messageErreur(e));
    }
  };

  const supprimer = async (id) => {
    try {
      await supprimerTache(id);
      await chargerTaches();
    } catch (e) {
      Alert.alert('Erreur', messageErreur(e));
    }
  };

  // --- Contenu affiché selon l'état ---
  let contenu;
  if (chargement) {
    contenu = (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color={COULEURS.primaire} />
        <Text style={styles.texteGris}>Chargement des tâches…</Text>
      </View>
    );
  } else if (erreur) {
    contenu = (
      <View style={styles.centre}>
        <Text style={styles.iconeErreur}>⚠</Text>
        <Text style={styles.titreErreur}>Impossible de joindre le serveur</Text>
        <Text style={styles.texteGris}>{erreur}</Text>
        <Pressable style={styles.boutonReessayer} onPress={reessayer}>
          <Text style={styles.texteBouton}>Réessayer</Text>
        </Pressable>
      </View>
    );
  } else {
    contenu = (
      <FlatList
        data={taches}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={<Text style={styles.texteGris}>Aucune tâche pour le moment.</Text>}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => navigation.navigate('Detail', {
              id: item.id,
              titre: item.titre,
              categorie: item.categorie,
              terminee: item.terminee,
            })}
          >
            <TacheCard
              titre={item.titre}
              categorie={item.categorie || 'Sans catégorie'}
              terminee={item.terminee}
              onToggle={() => basculer(item)}
              onDelete={() => supprimer(item.id)}
            />
          </Pressable>
        )}
        contentContainerStyle={styles.listContainer}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.appTitle}>TaskFlow</Text>
          <Pressable style={styles.addButton} onPress={() => navigation.navigate('Ajouter')}>
            <Text style={styles.addButtonText}>Ajouter</Text>
          </Pressable>
        </View>
        {contenu}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COULEURS.fond },
  container: { flex: 1, padding: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, marginTop: 10 },
  appTitle: { fontSize: 28, fontWeight: 'bold', color: COULEURS.primaire },
  addButton: { backgroundColor: COULEURS.primaire, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  addButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
  listContainer: { paddingBottom: 20, gap: 10 },
  centre: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, gap: 12 },
  texteGris: { color: COULEURS.muted, fontSize: 15, textAlign: 'center' },
  iconeErreur: { fontSize: 48, color: COULEURS.texte },
  titreErreur: { fontSize: 18, fontWeight: 'bold', color: '#C62828', textAlign: 'center' },
  boutonReessayer: { backgroundColor: COULEURS.texte, paddingHorizontal: 28, paddingVertical: 12, borderRadius: 8, marginTop: 8 },
  texteBouton: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
});