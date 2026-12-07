import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AccueilScreen from '../screens/AccueilScreen';
import AjouterScreen from '../screens/AjouterScreen';
import DetailScreen from '../screens/DetailScreen';
import { useOuvertureNotification } from '../hooks/useOuvertureNotification';

const Stack = createNativeStackNavigator();

export default function AccueilStack() {
  useOuvertureNotification(); // toucher un rappel -> écran Detail

  return (
    <Stack.Navigator initialRouteName="Accueil">
      <Stack.Screen name="Accueil" component={AccueilScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Ajouter" component={AjouterScreen} options={{ title: 'Nouvelle tâche' }} />
      <Stack.Screen name="Detail" component={DetailScreen} options={{ title: 'Détail de la tâche' }} />
    </Stack.Navigator>
  );
}