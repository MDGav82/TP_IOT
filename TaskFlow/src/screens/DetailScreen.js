import React, { useEffect, useState } from 'react';
import {
  StyleSheet, Text, View, Pressable, SafeAreaView, ScrollView, ActivityIndicator, Alert, Image,
} from 'react-native';
import * as Location from 'expo-location';
import { getTache, modifierTache, envoyerPhoto, urlPhoto, messageErreur } from '../services/api';
import { choisirPhoto } from '../services/photo';
import { mettreAJourRappel } from '../services/notifications';
import { demanderPermissionPosition, positionDejaAutorisee } from '../services/permissions';
import { obtenirLieuActuel } from '../services/localisation';
import { distanceEnMetres, formaterDistance } from '../utils/distance';
import { depuisMySQL, formaterDateHeure } from '../utils/dates';
import { COULEURS } from '../styles/couleurs';

// Plan factice : quelques "rues" et une épingle au centre
function PlanFactice() {
  return (
    <View style={styles.plan}>
      <View style={[styles.rueH, { top: '20%' }]} />
      <View style={[styles.rueH, { top: '55%' }]} />
      <View style={[styles.rueH, { top: '80%' }]} />
      <View style={[styles.rueV, { left: '58%' }]} />
      <Text style={styles.epingle}>📍</Text>
    </View>
  );
}

export default function DetailScreen({ route, navigation }) {
  const { id, titre, categorie, terminee } = route.params || {};

  // Affiche tout de suite les infos reçues de l'accueil,
  // puis les remplace par la version à jour lue dans l'API.
  const [tache, setTache] = useState({ id, titre, categorie, terminee: Boolean(terminee) });
  const [envoi, setEnvoi] = useState(false);
  const [maPosition, setMaPosition] = useState(null);
  const [majLieu, setMajLieu] = useState(false);
  const [photoLocale, setPhotoLocale] = useState(null); // aperçu immédiat avant / pendant l'envoi
  const [envoiPhoto, setEnvoiPhoto] = useState(false);
  const [infoPhoto, setInfoPhoto] = useState(null);
  const [erreurChargement, setErreurChargement] = useState(null);

  useEffect(() => {
    getTache(id)
      .then(setTache)
      .catch((e) => setErreurChargement(messageErreur(e))); // ex. supprimée depuis un autre appareil
  }, [id]);

  // Distance : uniquement si la permission est DÉJÀ accordée (pas de demande à l'ouverture)
  useEffect(() => {
    let actif = true;
    (async () => {
      if (!(await positionDejaAutorisee())) return;
      try {
        const position = (await Location.getLastKnownPositionAsync())
          || (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
        if (actif && position) setMaPosition(position.coords);
      } catch {
        // distance non affichée, ce n'est pas bloquant
      }
    })();
    return () => { actif = false; };
  }, []);

  const basculer = async () => {
    const nouvelEtat = !tache.terminee;
    setEnvoi(true);
    try {
      const tacheAJour = await modifierTache(id, { terminee: nouvelEtat });
      setTache(tacheAJour); // -> MAJ l'affichage
      mettreAJourRappel(tacheAJour).catch(() => {}); // terminée -> rappel annulé ; à faire -> reprogrammé
    } catch (e) {
      Alert.alert('Échec de la modification', messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  };

  // Associe (ou remplace) le lieu de la tâche par la position actuelle
  const utiliserPositionActuelle = async () => {
    if (!(await demanderPermissionPosition())) return;
    setMajLieu(true);
    try {
      const { latitude, longitude, adresse } = await obtenirLieuActuel();
      const tacheAJour = await modifierTache(id, { latitude, longitude, adresse });
      setTache(tacheAJour);
      setMaPosition({ latitude, longitude });
    } catch (e) {
      Alert.alert('Échec de la mise à jour du lieu', messageErreur(e));
    } finally {
      setMajLieu(false);
    }
  };

  // Photo : choix (caméra / galerie) -> compression -> envoi multipart
  const ajouterPhoto = async (source) => {
    let photo;
    try {
      photo = await choisirPhoto(source);
    } catch {
      Alert.alert('Photo', "Impossible d'ouvrir l'appareil photo ou la galerie.");
      return;
    }
    if (!photo) return; // annulé ou permission refusée

    setPhotoLocale(photo);
    setInfoPhoto(null);
    setEnvoiPhoto(true);
    try {
      const photoUrl = await envoyerPhoto(id, photo);
      setTache((t) => ({ ...t, photo_url: photoUrl }));
      setInfoPhoto(`✓ Photo envoyée au serveur · ${photo.width}×${photo.height}`);
    } catch (e) {
      setPhotoLocale(null);
      Alert.alert("Échec de l'envoi de la photo", messageErreur(e));
    } finally {
      setEnvoiPhoto(false);
    }
  };

  // Tâche introuvable ou serveur injoignable : message clair plutôt qu'une fiche vide
  if (erreurChargement) {
    return (
      <SafeAreaView style={styles.ecran}>
        <View style={styles.centreErreur}>
          <Text style={styles.titreErreur}>Impossible d’afficher cette tâche</Text>
          <Text style={styles.texteErreur}>{erreurChargement}</Text>
          <Pressable style={styles.boutonRetour} onPress={() => navigation.goBack()}>
            <Text style={styles.texteBoutonRetour}>Retour à la liste</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const sourcePhoto = photoLocale?.uri || urlPhoto(tache.photo_url);
  const aUnLieu = tache.latitude != null && tache.longitude != null;
  const distance = aUnLieu && maPosition ? distanceEnMetres(maPosition, tache) : null;
  const echeance = depuisMySQL(tache.date_echeance);

  return (
    <SafeAreaView style={styles.ecran}>
      <ScrollView contentContainerStyle={styles.conteneur}>
        <View style={styles.carte}>
          <Text style={styles.titreTache}>{tache.titre || 'Titre'}</Text>
          <Text style={styles.info}>Catégorie : {tache.categorie || 'Sans catégorie'}</Text>
          {echeance && <Text style={styles.info}>📅 Échéance : {formaterDateHeure(echeance)}</Text>}
          <Text style={[styles.statut, tache.terminee ? styles.statutTerminee : styles.statutAFaire]}>
            {tache.terminee ? '✓ Terminée' : '○ À faire'}
          </Text>

          <Pressable
            style={[styles.bouton, envoi && styles.boutonDesactive]}
            onPress={basculer}
            disabled={envoi}
          >
            {envoi ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.texteBouton}>
                {tache.terminee ? 'Marquer à faire' : 'Marquer terminée'}
              </Text>
            )}
          </Pressable>
          <Pressable onPress={() => navigation.goBack()} style={styles.retour}>
            <Text style={styles.texteRetour}>Retour</Text>
          </Pressable>
        </View>

        <View style={styles.carte}>
          <Text style={styles.titreSection}>📷 Photo</Text>
          {sourcePhoto ? (
            <View>
              <Image source={{ uri: sourcePhoto }} style={styles.photo} resizeMode="cover" />
              {envoiPhoto && (
                <View style={styles.voilePhoto}>
                  <ActivityIndicator color="#FFFFFF" size="large" />
                </View>
              )}
            </View>
          ) : (
            <Text style={styles.texteGris}>Aucune photo pour cette tâche.</Text>
          )}

          <View style={styles.rangeeBoutons}>
            <Pressable
              style={[styles.boutonPhoto, styles.boutonSombre, envoiPhoto && styles.boutonDesactive]}
              onPress={() => ajouterPhoto('camera')}
              disabled={envoiPhoto}
            >
              <Text style={styles.texteBouton}>📷 Prendre</Text>
            </Pressable>
            <Pressable
              style={[styles.boutonPhoto, styles.boutonClair, envoiPhoto && styles.boutonDesactive]}
              onPress={() => ajouterPhoto('galerie')}
              disabled={envoiPhoto}
            >
              <Text style={styles.texteBouton}>🖼 Galerie</Text>
            </Pressable>
          </View>
          {infoPhoto && <Text style={styles.confirmation}>{infoPhoto}</Text>}
        </View>

        <View style={styles.carte}>
          <Text style={styles.titreSection}>📍 Lieu</Text>
          {aUnLieu ? (
            <>
              <Text style={styles.adresse}>{tache.adresse || 'Adresse inconnue'}</Text>
              <Text style={styles.coordonnees}>
                {tache.latitude.toFixed(4)}, {tache.longitude.toFixed(4)}
                {distance != null && ` · à ${formaterDistance(distance)} de vous`}
              </Text>
              <PlanFactice />
            </>
          ) : (
            <Text style={styles.texteGris}>Aucun lieu associé à cette tâche.</Text>
          )}

          <Pressable
            style={[styles.boutonSecondaire, majLieu && styles.boutonDesactive]}
            onPress={utiliserPositionActuelle}
            disabled={majLieu}
          >
            {majLieu
              ? <ActivityIndicator color="#FFFFFF" />
              : <Text style={styles.texteBouton}>Utiliser ma position actuelle</Text>}
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: COULEURS.fond },
  conteneur: { padding: 20, gap: 16 },
  centreErreur: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  titreErreur: { fontSize: 18, fontWeight: 'bold', color: COULEURS.texte, textAlign: 'center', marginBottom: 8 },
  texteErreur: { fontSize: 15, color: COULEURS.muted, textAlign: 'center' },
  boutonRetour: { backgroundColor: COULEURS.primaire, borderRadius: 8, paddingVertical: 12, paddingHorizontal: 24, marginTop: 20 },
  texteBoutonRetour: { color: COULEURS.blanc, fontSize: 16, fontWeight: 'bold' },
  carte: { backgroundColor: '#FFFFFF', padding: 24, borderRadius: 12, borderWidth: 1, borderColor: '#EFEFEF' },
  titreTache: { fontSize: 20, fontWeight: 'bold', color: COULEURS.texte, marginBottom: 8 },
  info: { fontSize: 14, color: COULEURS.texte, marginBottom: 12 },
  statut: { fontSize: 15, fontWeight: '600', marginBottom: 20 },
  statutTerminee: { color: '#2E7D32' },
  statutAFaire: { color: '#EF6C00' },
  bouton: { backgroundColor: COULEURS.primaire, padding: 14, borderRadius: 8, alignItems: 'center', marginBottom: 16, minHeight: 50, justifyContent: 'center' },
  boutonSecondaire: { backgroundColor: COULEURS.secondaire, padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 16, minHeight: 50, justifyContent: 'center' },
  boutonDesactive: { opacity: 0.6 },
  texteBouton: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  retour: { alignItems: 'center' },
  texteRetour: { color: COULEURS.muted, fontSize: 14, fontWeight: '500' },
  titreSection: { fontSize: 16, fontWeight: 'bold', color: COULEURS.texte, marginBottom: 8 },
  adresse: { fontSize: 14, color: COULEURS.texte },
  coordonnees: { fontSize: 12, color: COULEURS.muted, marginTop: 4, marginBottom: 12 },
  texteGris: { fontSize: 14, color: COULEURS.muted },
  plan: { height: 120, borderRadius: 8, backgroundColor: '#EEF2F5', overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  rueH: { position: 'absolute', left: 0, right: 0, height: 10, backgroundColor: '#FFFFFF' },
  rueV: { position: 'absolute', top: 0, bottom: 0, width: 10, backgroundColor: '#FFFFFF' },
  epingle: { fontSize: 30 },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: 8, backgroundColor: '#EEF2F5' },
  voilePhoto: { ...StyleSheet.absoluteFillObject, borderRadius: 8, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center' },
  rangeeBoutons: { flexDirection: 'row', gap: 10, marginTop: 12 },
  boutonPhoto: { flex: 1, padding: 14, borderRadius: 8, alignItems: 'center', justifyContent: 'center', minHeight: 50 },
  boutonSombre: { backgroundColor: COULEURS.texte },
  boutonClair: { backgroundColor: COULEURS.secondaire },
  confirmation: { color: COULEURS.succes, fontSize: 13, marginTop: 10 },
});
