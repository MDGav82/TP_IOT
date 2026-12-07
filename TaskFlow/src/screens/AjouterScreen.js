import React, { useEffect, useState } from 'react';
import {
  StyleSheet, Text, View, TextInput, Pressable, SafeAreaView, ActivityIndicator, Alert, Platform,
} from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { creerTache, getCategories, messageErreur } from '../services/api';
import { demanderPermissionPosition } from '../services/permissions';
import { obtenirLieuActuel } from '../services/localisation';
import { programmerRappel, heureDuRappel } from '../services/notifications';
import { versMySQL, formaterDateHeure } from '../utils/dates';
import { COULEURS } from '../styles/couleurs';

// les tâches sont créées pour l'utilisateur 1 de la bdd.
const UTILISATEUR_ID = 1;

// Échéance proposée par défaut : demain à 10:00
function echeanceParDefaut() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(10, 0, 0, 0);
  return d;
}

export default function AjouterScreen({ navigation }) {
  const [titre, setTitre] = useState('');
  const [categorieId, setCategorieId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [envoi, setEnvoi] = useState(false);

  const [lieu, setLieu] = useState(null);
  const [rechercheLieu, setRechercheLieu] = useState(false);

  const [echeance, setEcheance] = useState(null);
  const [selecteurIosVisible, setSelecteurIosVisible] = useState(false);

  // Charge les catégories une seule fois, à l'ouverture du formulaire
  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch((e) => Alert.alert('Erreur', messageErreur(e)));
  }, []);

  // --- Lieu : permission demandée au moment du clic, pas à l'ouverture de l'écran ---
  async function utiliserPositionActuelle() {
    if (!(await demanderPermissionPosition())) return; // refus -> la tâche reste sans lieu
    setRechercheLieu(true);
    try {
      setLieu(await obtenirLieuActuel());
    } catch {
      Alert.alert('Position indisponible', 'Vérifiez que la localisation du téléphone est activée.');
    } finally {
      setRechercheLieu(false);
    }
  }

  // --- Échéance : Android = 2 dialogues (date puis heure), iOS = sélecteur intégré ---
  function choisirEcheance() {
    const depart = echeance || echeanceParDefaut();
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: depart,
        mode: 'date',
        minimumDate: new Date(),
        onChange: (evenement, date) => {
          if (evenement.type !== 'set' || !date) return;
          DateTimePickerAndroid.open({
            value: date,
            mode: 'time',
            is24Hour: true,
            onChange: (ev2, dateHeure) => {
              if (ev2.type === 'set' && dateHeure) setEcheance(dateHeure);
            },
          });
        },
      });
    } else {
      if (!echeance) setEcheance(depart);
      setSelecteurIosVisible((v) => !v);
    }
  }

  const handleAjouter = async () => {
    if (!titre.trim()) {
      Alert.alert('Titre manquant', 'Veuillez saisir un titre pour la tâche.');
      return;
    }

    setEnvoi(true);
    try {
      const tacheCreee = await creerTache({
        titre: titre.trim(),
        categorie_id: categorieId,
        utilisateur_id: UTILISATEUR_ID,
        latitude: lieu?.latitude ?? null,
        longitude: lieu?.longitude ?? null,
        adresse: lieu?.adresse ?? null,
        date_echeance: echeance ? versMySQL(echeance) : null,
      });

      // Rappel 1 h avant : on passe la Date locale (pas besoin de relire le texte MySQL)
      if (echeance && heureDuRappel(echeance)) {
        const programme = await programmerRappel({ ...tacheCreee, date_echeance: echeance }).catch(() => false);
        if (!programme) {
          Alert.alert(
            'Tâche créée sans rappel',
            'Les notifications ne sont pas autorisées : aucun rappel ne sera envoyé pour cette tâche.'
          );
        }
      }
      navigation.goBack(); // l'accueil se recharge via useFocusEffect
    } catch (e) {
      Alert.alert("Échec de l'ajout", messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  };

  // Ligne de confirmation : "✓ Lieu : Écouen · ✓ Rappel programmé 1 h avant"
  let infoRappel = null;
  if (echeance) {
    infoRappel = heureDuRappel(echeance) ? '✓ Rappel programmé 1 h avant' : '⚠ Échéance dans moins d’1 h : pas de rappel';
  }
  const confirmations = [lieu && `✓ Lieu : ${lieu.ville || lieu.adresse}`, infoRappel].filter(Boolean);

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

        <Text style={styles.label}>Échéance</Text>
        <View style={styles.ligne}>
          <Pressable style={[styles.input, styles.champEcheance]} onPress={choisirEcheance} disabled={envoi}>
            <Text style={echeance ? styles.texteChamp : styles.texteChampVide}>
              📅 {echeance ? `Échéance : ${formaterDateHeure(echeance)}` : 'Aucune échéance'}
            </Text>
          </Pressable>
          {echeance && (
            <Pressable
              style={styles.boutonEffacer}
              onPress={() => { setEcheance(null); setSelecteurIosVisible(false); }}
              disabled={envoi}
            >
              <Text style={styles.texteEffacer}>✕</Text>
            </Pressable>
          )}
        </View>
        {Platform.OS === 'ios' && selecteurIosVisible && echeance && (
          <DateTimePicker
            value={echeance}
            mode="datetime"
            display="spinner"
            minimumDate={new Date()}
            locale="fr-FR"
            onChange={(_, date) => date && setEcheance(date)}
          />
        )}

        <Pressable
          style={[styles.boutonSecondaire, (envoi || rechercheLieu) && styles.buttonDesactive]}
          onPress={utiliserPositionActuelle}
          disabled={envoi || rechercheLieu}
        >
          {rechercheLieu
            ? <ActivityIndicator color="#FFFFFF" />
            : <Text style={styles.buttonText}>📍 {lieu ? 'Mettre à jour le lieu' : 'Lieu actuel'}</Text>}
        </Pressable>

        {confirmations.length > 0 && (
          <Text style={styles.confirmation}>{confirmations.join(' · ')}</Text>
        )}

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
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  champEcheance: { flex: 1 },
  texteChamp: { fontSize: 16, color: COULEURS.texte },
  texteChampVide: { fontSize: 16, color: COULEURS.muted },
  boutonEffacer: { padding: 12 },
  texteEffacer: { fontSize: 18, color: COULEURS.muted, fontWeight: 'bold' },
  boutonSecondaire: { backgroundColor: COULEURS.secondaire, borderRadius: 8, padding: 14, alignItems: 'center', marginTop: 20, minHeight: 50, justifyContent: 'center' },
  confirmation: { color: COULEURS.succes, fontSize: 13, marginTop: 10, textAlign: 'center' },
  button: { backgroundColor: COULEURS.primaire, borderRadius: 8, padding: 15, alignItems: 'center', marginTop: 24, minHeight: 52, justifyContent: 'center' },
  buttonDesactive: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});
