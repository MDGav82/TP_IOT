import React, { useState } from 'react';
import {
  StyleSheet, Text, TextInput, Pressable, SafeAreaView, ActivityIndicator,
  KeyboardAvoidingView, ScrollView, Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { messageErreur } from '../services/api';
import { COULEURS } from '../styles/couleurs';

export default function ConnexionScreen({ navigation }) {
  const { connexion } = useAuth();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [erreur, setErreur] = useState(null);

  async function seConnecter() {
    if (!email.trim() || !motDePasse) {
      setErreur('Saisissez votre email et votre mot de passe.');
      return;
    }
    setErreur(null);
    setEnvoiEnCours(true);
    try {
      // Succès : AuthContext reçoit le token et App.js affiche l'application
      await connexion(email.trim(), motDePasse);
    } catch (e) {
      setErreur(messageErreur(e)); // ex. « Identifiants invalides »
      setEnvoiEnCours(false);
    }
  }

  return (
    <SafeAreaView style={styles.ecran}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.conteneur} keyboardShouldPersistTaps="handled">
          <Text style={styles.titre}>TaskFlow</Text>
          <Text style={styles.sousTitre}>Connectez-vous pour retrouver vos tâches</Text>

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="vous@exemple.com"
            placeholderTextColor={COULEURS.muted}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            editable={!envoiEnCours}
          />

          <Text style={styles.label}>Mot de passe</Text>
          <TextInput
            style={styles.input}
            value={motDePasse}
            onChangeText={setMotDePasse}
            placeholder="••••••••"
            placeholderTextColor={COULEURS.muted}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="current-password"
            editable={!envoiEnCours}
            onSubmitEditing={seConnecter}
          />

          {erreur && <Text style={styles.erreur}>{erreur}</Text>}

          <Pressable
            style={[styles.bouton, envoiEnCours && styles.boutonDesactive]}
            onPress={seConnecter}
            disabled={envoiEnCours}
          >
            {envoiEnCours
              ? <ActivityIndicator color={COULEURS.blanc} />
              : <Text style={styles.boutonTexte}>Se connecter</Text>}
          </Pressable>

          <Pressable style={styles.lien} onPress={() => navigation.navigate('Inscription')} disabled={envoiEnCours}>
            <Text style={styles.lienTexte}>
              Pas encore de compte ? <Text style={styles.lienFort}>S’inscrire</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: COULEURS.fond },
  flex: { flex: 1 },
  conteneur: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  titre: { fontSize: 34, fontWeight: 'bold', color: COULEURS.primaire, textAlign: 'center' },
  sousTitre: { fontSize: 15, color: COULEURS.muted, textAlign: 'center', marginTop: 6, marginBottom: 24 },
  label: { fontSize: 16, fontWeight: 'bold', color: COULEURS.texte, marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: COULEURS.blanc, borderWidth: 1, borderColor: COULEURS.muted, borderRadius: 8, padding: 12, fontSize: 16, color: COULEURS.texte },
  erreur: { color: COULEURS.danger, fontSize: 14, marginTop: 14, textAlign: 'center' },
  bouton: { backgroundColor: COULEURS.primaire, borderRadius: 8, padding: 15, alignItems: 'center', marginTop: 24, minHeight: 52, justifyContent: 'center' },
  boutonDesactive: { opacity: 0.6 },
  boutonTexte: { color: COULEURS.blanc, fontSize: 16, fontWeight: 'bold' },
  lien: { marginTop: 20, padding: 8, alignItems: 'center' },
  lienTexte: { fontSize: 15, color: COULEURS.texte },
  lienFort: { color: COULEURS.primaire, fontWeight: 'bold' },
});
