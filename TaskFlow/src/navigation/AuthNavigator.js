import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ConnexionScreen from '../screens/ConnexionScreen';
import InscriptionScreen from '../screens/InscriptionScreen';

const Stack = createNativeStackNavigator();

// Écrans accessibles sans être connecté
export default function AuthNavigator() {
  return (
    <Stack.Navigator initialRouteName="Connexion">
      <Stack.Screen name="Connexion" component={ConnexionScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="Inscription"
        component={InscriptionScreen}
        options={{ title: 'Créer un compte', headerBackTitle: 'Retour' }}
      />
    </Stack.Navigator>
  );
}
