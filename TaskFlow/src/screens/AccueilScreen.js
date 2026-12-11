import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  StyleSheet, Text, View, FlatList, Pressable, SafeAreaView, ActivityIndicator, Alert,
} from 'react-native';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { useSecousse } from '../hooks/useSecousse';
import { useTempsReel } from '../hooks/useTempsReel';
import TacheCard from '../components/TacheCard';
import {
  getTaches, modifierTache, supprimerTache, messageErreur, normaliserTache, CLIENT_ID,
} from '../services/api';
import { annulerRappel, mettreAJourRappel } from '../services/notifications';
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

  // --- Bandeau d'information temporaire (secousse, modification venue d'un autre appareil) ---
  const [bandeau, setBandeau] = useState(null);
  const minuteurBandeau = useRef(null);

  const afficherBandeau = useCallback((message, duree = 2000) => {
    setBandeau(message);
    clearTimeout(minuteurBandeau.current);
    minuteurBandeau.current = setTimeout(() => setBandeau(null), duree);
  }, []);

  // Pas de setState après démontage
  useEffect(() => () => clearTimeout(minuteurBandeau.current), []);

  // --- Secouer pour rafraîchir ---
  const estVisible = useIsFocused(); // capteur actif uniquement quand la liste est à l'écran

  // useCallback : même référence d'un rendu à l'autre -> useSecousse ne se réabonne pas en boucle
  const rafraichir = useCallback(async () => {
    await chargerTaches();
    afficherBandeau('↻ Secousse détectée — liste rafraîchie');
  }, [chargerTaches, afficherBandeau]);

  useSecousse(rafraichir, 1.8, estVisible);

  // --- Temps réel : chaque événement du serveur est appliqué directement à la liste ---
  const appliquerEvenement = useCallback((ev) => {
    if (!ev?.tache?.id) return;
    const tache = ev.type === 'tache_supprimee' ? ev.tache : normaliserTache(ev.tache);
    const venantDAilleurs = ev.origine !== CLIENT_ID;

    if (ev.type === 'tache_creee') {
      // Sans doublon : l'appareil auteur a peut-être déjà la tâche (rechargement au retour sur l'accueil)
      setTaches((prev) => (prev.some((t) => t.id === tache.id) ? prev : [...prev, tache]));
      if (venantDAilleurs) afficherBandeau(`« ${tache.titre} » ajoutée sur un autre appareil`, 3000);
    } else if (ev.type === 'tache_modifiee') {
      setTaches((prev) => prev.map((t) => (t.id === tache.id ? { ...t, ...tache } : t)));
      if (venantDAilleurs) {
        afficherBandeau(`« ${tache.titre} » ${tache.terminee ? 'terminée' : 'modifiée'} sur un autre appareil`, 3000);
        if (tache.terminee) annulerRappel(tache.id).catch(() => {}); // pas de rappel pour une tâche faite
      }
    } else if (ev.type === 'tache_supprimee') {
      setTaches((prev) => prev.filter((t) => t.id !== tache.id));
      if (venantDAilleurs) {
        afficherBandeau(`« ${tache.titre ?? 'Une tâche'} » supprimée sur un autre appareil`, 3000);
        annulerRappel(tache.id).catch(() => {});
      }
    }
  }, [afficherBandeau]);

  // À chaque (re)connexion : on recharge, pour rattraper les événements manqués pendant la coupure
  const { connecte } = useTempsReel(appliquerEvenement, chargerTaches);

  const reessayer = () => {
    setChargement(true);
    setErreur(null);
    chargerTaches();
  };

  const basculer = async (tache) => {
    try {
      const tacheAJour = await modifierTache(tache.id, { terminee: !tache.terminee });
      mettreAJourRappel(tacheAJour).catch(() => {}); // terminée -> rappel annulé ; à faire -> reprogrammé
      await chargerTaches();
    } catch (e) {
      Alert.alert('Erreur', messageErreur(e));
    }
  };

  const supprimer = async (id) => {
    try {
      await supprimerTache(id);
      annulerRappel(id).catch(() => {});
      await chargerTaches();
    } catch (e) {
      Alert.alert('Erreur', messageErreur(e));
    }
  };

  // Suppression définitive : on demande confirmation avant d'appeler l'API
  const confirmerSuppression = (tache) => {
    Alert.alert(
      'Supprimer la tâche ?',
      `« ${tache.titre} » sera supprimée définitivement.`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: () => supprimer(tache.id) },
      ],
    );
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
              onBasculer={() => basculer(item)}
              onSupprimer={() => confirmerSuppression(item)}
            />
          </Pressable>
        )}
        contentContainerStyle={styles.liste}
      />
    );
  }

  return (
    <SafeAreaView style={styles.ecran}>
      <View style={styles.conteneur}>
        <View style={styles.entete}>
          <Text style={styles.titreApp}>TaskFlow</Text>
          <Pressable style={styles.boutonAjouter} onPress={() => navigation.navigate('Ajouter')}>
            <Text style={styles.texteBoutonAjouter}>Ajouter</Text>
          </Pressable>
        </View>
        <View style={[styles.etatConnexion, connecte ? styles.etatConnecte : styles.etatDeconnecte]}>
          <Text style={[styles.texteConnexion, { color: connecte ? COULEURS.succes : '#EF6C00' }]}>
            {connecte ? '● Temps réel connecté' : '○ Temps réel : reconnexion…'}
          </Text>
        </View>
        {bandeau && (
          <View style={styles.bandeau}>
            <Text style={styles.texteBandeau}>{bandeau}</Text>
          </View>
        )}
        {contenu}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: COULEURS.fond },
  conteneur: { flex: 1, padding: 20 },
  entete: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, marginTop: 10 },
  titreApp: { fontSize: 28, fontWeight: 'bold', color: COULEURS.primaire },
  boutonAjouter: { backgroundColor: COULEURS.primaire, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  texteBoutonAjouter: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
  liste: { paddingBottom: 20, gap: 10 },
  centre: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, gap: 12 },
  texteGris: { color: COULEURS.muted, fontSize: 15, textAlign: 'center' },
  iconeErreur: { fontSize: 48, color: COULEURS.texte },
  titreErreur: { fontSize: 18, fontWeight: 'bold', color: '#C62828', textAlign: 'center' },
  boutonReessayer: { backgroundColor: COULEURS.texte, paddingHorizontal: 28, paddingVertical: 12, borderRadius: 8, marginTop: 8 },
  texteBouton: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  bandeau: { backgroundColor: COULEURS.texte, borderRadius: 8, paddingVertical: 10, alignItems: 'center', marginBottom: 12 },
  texteBandeau: { color: '#FFFFFF', fontWeight: '600', fontSize: 14, textAlign: 'center', paddingHorizontal: 8 },
  etatConnexion: { borderRadius: 8, paddingVertical: 6, alignItems: 'center', marginBottom: 12 },
  etatConnecte: { backgroundColor: '#E8F5E9' },
  etatDeconnecte: { backgroundColor: '#FFF3E0' },
  texteConnexion: { fontSize: 13, fontWeight: '600' },
});