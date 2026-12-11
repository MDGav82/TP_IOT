import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer, NavigationIndependentTree } from '@react-navigation/native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import ErrorBoundary from './src/components/ErrorBoundary';
import AppNavigator from './src/navigation/AppNavigator';
import AuthNavigator from './src/navigation/AuthNavigator';
import { COULEURS } from './src/styles/couleurs';

// Choisit la navigation selon la présence d'un token dans SecureStore
function Racine() {
  const { token, chargement } = useAuth();

  if (chargement) {
    // lecture du token en cours : on ne sait pas encore quel écran afficher
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color={COULEURS.primaire} />
      </View>
    );
  }

  return token ? <AppNavigator /> : <AuthNavigator />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        {/* expo-router a déjà sa propre navigation : notre arbre en est indépendant */}
        <NavigationIndependentTree>
          <NavigationContainer>
            <Racine />
          </NavigationContainer>
        </NavigationIndependentTree>
      </AuthProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COULEURS.fond },
});
