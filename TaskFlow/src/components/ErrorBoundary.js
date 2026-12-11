import React from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { COULEURS } from '../styles/couleurs';

// Attrape les erreurs de rendu des écrans qu'il entoure : l'utilisateur voit un message
// et peut réessayer, au lieu d'un écran blanc / d'un plantage de l'application.
// (Seul un composant classe peut le faire : getDerivedStateFromError n'a pas d'équivalent en hook.)
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { erreur: null };
  }

  static getDerivedStateFromError(erreur) {
    return { erreur };
  }

  componentDidCatch(erreur, infos) {
    // En production on l'enverrait à un service de suivi (Sentry…) ; ici, trace pour le développeur
    console.error('Erreur attrapée par ErrorBoundary :', erreur, infos?.componentStack);
  }

  reessayer = () => {
    this.setState({ erreur: null }); // réaffiche les écrans enfants
  };

  render() {
    if (!this.state.erreur) return this.props.children;

    return (
      <View style={styles.centre}>
        <Text style={styles.icone}>⚠</Text>
        <Text style={styles.titre}>Une erreur est survenue</Text>
        <Text style={styles.texte}>L’application a rencontré un problème inattendu.</Text>
        <Pressable style={styles.bouton} onPress={this.reessayer}>
          <Text style={styles.texteBouton}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: COULEURS.fond },
  icone: { fontSize: 48, color: COULEURS.danger, marginBottom: 12 },
  titre: { fontSize: 20, fontWeight: 'bold', color: COULEURS.texte, marginBottom: 8, textAlign: 'center' },
  texte: { fontSize: 15, color: COULEURS.muted, textAlign: 'center' },
  bouton: { backgroundColor: COULEURS.primaire, borderRadius: 8, paddingVertical: 12, paddingHorizontal: 28, marginTop: 24 },
  texteBouton: { color: COULEURS.blanc, fontSize: 16, fontWeight: 'bold' },
});
