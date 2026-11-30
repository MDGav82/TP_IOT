import React, { useEffect, useState } from 'react';
import {
  StyleSheet, Text, View, TextInput, Pressable, SafeAreaView, ActivityIndicator, Alert,
} from 'react-native';
import { creerTache, getCategories, messageErreur } from '../services/api';
import { COULEURS } from '../styles/couleurs';

// les tâches sont créées pour l'utilisateur 1 de la bdd.
const UTILISATEUR_ID = 1;

export default function AjouterScreen({ navigation }) {
  const [titre, setTitre] = useState('');
  const [categorieId, setCategorieId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [envoi, setEnvoi] = useState(false);

  // Charge les catégories une seule fois, à l'ouverture du formulaire
  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch((e) => Alert.alert('Erreur', messageErreur(e)));
  }, []);

  const handleAjouter = async () => {
    if (!titre.trim()) {
      Alert.alert('Titre manquant', 'Veuillez saisir un titre pour la tâche.');
      return;
    }

    setEnvoi(true);
    try {
      await creerTache({
        titre: titre.trim(),
        categorie_id: categorieId,
        utilisateur_id: UTILISATEUR_ID,
      });
      navigation.goBack(); // l'accueil se recharge via useFocusEffect
    } catch (e) {
      Alert.alert("Échec de l'ajout", messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.label}>Titre de la tâche</Text>
        <TextInput
          style={styles.input}
          placeholder="Titre de la tâche"
          placeholderTextColor={COULEURS.muted}
          value={titre}
          onChangeText={setTitre}
          editable={!envoi}
        />

        <Text style={styles.label}>Catégorie</Text>
        <View style={styles.chips}>
          {categories.map((categorie) => {
            const selectionnee = categorie.id === categorieId;
            return (
              <Pressable
                key={categorie.id}
                style={[styles.chip, selectionnee && styles.chipSelectionnee]}
                
                // 2e appui sur la catégorie choisie -> désélection
                onPress={() => setCategorieId(selectionnee ? null : categorie.id)}
                disabled={envoi}
              >
                <Text style={[styles.chipTexte, selectionnee && styles.chipTexteSelectionne]}>
                  {categorie.nom}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          style={[styles.button, envoi && styles.buttonDesactive]}
          onPress={handleAjouter}
          disabled={envoi}
        >
          {envoi ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>Enregistrer</Text>}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COULEURS.fond },
  container: { flex: 1, padding: 20 },
  label: { fontSize: 16, fontWeight: 'bold', color: COULEURS.texte, marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: COULEURS.muted, borderRadius: 8, padding: 12, fontSize: 16, color: COULEURS.texte },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, borderWidth: 1, borderColor: COULEURS.muted, backgroundColor: '#FFFFFF' },
  chipSelectionnee: { backgroundColor: COULEURS.primaire, borderColor: COULEURS.primaire },
  chipTexte: { color: COULEURS.texte, fontWeight: '600' },
  chipTexteSelectionne: { color: '#FFFFFF' },
  button: { backgroundColor: COULEURS.primaire, borderRadius: 8, padding: 15, alignItems: 'center', marginTop: 24, minHeight: 52, justifyContent: 'center' },
  buttonDesactive: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});