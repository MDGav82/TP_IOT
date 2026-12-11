import React, { useState } from 'react';
import {
  StyleSheet, Text, TextInput, Pressable, SafeAreaView, ActivityIndicator,
  KeyboardAvoidingView, ScrollView, Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { messageErreur } from '../services/api';
import { EMAIL_VALIDE, MOT_DE_PASSE_VALIDE } from '../services/auth';
import { COULEURS } from '../styles/couleurs';

const REGLE_MOT_DE_PASSE = '8 caractères minimum, dont une majuscule et un chiffre';

export default function InscriptionScreen() {
  const { inscription } = useAuth();
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [erreur, setErreur] = useState(null);

  // Validation pendant la saisie : les messages n'apparaissent qu'une fois le champ rempli
  const emailInvalide = email.trim() !== '' && !EMAIL_VALIDE.test(email.trim());
  const motDePasseInvalide = motDePasse !== '' && !MOT_DE_PASSE_VALIDE.test(motDePasse);

  async function creerCompte() {
    if (!nom.trim() || !email.trim() || !motDePasse) {
      setErreur('Tous les champs sont obligatoires.');
      return;
    }
    if (emailInvalide || motDePasseInvalide) {
      setErreur('Corrigez les champs en rouge.');
      return;
    }
    setErreur(null);
    setEnvoiEnCours(true);
    try {
      // L'API renvoie directement un token : l'utilisateur est connecté dans la foulée
      await inscription(nom.trim(), email.trim(), motDePasse);
    } catch (e) {
      setErreur(messageErreur(e)); // ex. « Un compte existe déjà avec cet email »
      setEnvoiEnCours(false);
    }
  }

  return (
    <SafeAreaView style={styles.ecran}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.conteneur} keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>Nom</Text>
          <TextInput
            style={styles.input}
            value={nom}
            onChangeText={setNom}
            placeholder="Camille Martin"
            placeholderTextColor={COULEURS.muted}
            autoComplete="name"
            editable={!envoiEnCours}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={[styles.input, emailInvalide && styles.inputInvalide]}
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
          {emailInvalide && <Text style={styles.aide}>Adresse email invalide</Text>}

          <Text style={styles.label}>Mot de passe</Text>
          <TextInput
            style={[styles.input, motDePasseInvalide && styles.inputInvalide]}
            value={motDePasse}
            onChangeText={setMotDePasse}
            placeholder="••••••••"
            placeholderTextColor={COULEURS.muted}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            editable={!envoiEnCours}
          />
          {motDePasseInvalide && <Text style={styles.aide}>{REGLE_MOT_DE_PASSE}</Text>}

          {erreur && <Text style={styles.erreur}>{erreur}</Text>}

          <Pressable
            style={[styles.bouton, envoiEnCours && styles.boutonDesactive]}
            onPress={creerCompte}
            disabled={envoiEnCours}
          >
            {envoiEnCours
              ? <ActivityIndicator color={COULEURS.blanc} />
              : <Text style={styles.boutonTexte}>Créer mon compte</Text>}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: COULEURS.fond },
  flex: { flex: 1 },
  conteneur: { padding: 24 },
  label: { fontSize: 16, fontWeight: 'bold', color: COULEURS.texte, marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: COULEURS.blanc, borderWidth: 1, borderColor: COULEURS.muted, borderRadius: 8, padding: 12, fontSize: 16, color: COULEURS.texte },
  inputInvalide: { borderColor: COULEURS.danger },
  aide: { color: COULEURS.danger, fontSize: 13, marginTop: 6 },
  erreur: { color: COULEURS.danger, fontSize: 14, marginTop: 14, textAlign: 'center' },
  bouton: { backgroundColor: COULEURS.primaire, borderRadius: 8, padding: 15, alignItems: 'center', marginTop: 28, minHeight: 52, justifyContent: 'center' },
  boutonDesactive: { opacity: 0.6 },
  boutonTexte: { color: COULEURS.blanc, fontSize: 16, fontWeight: 'bold' },
});
