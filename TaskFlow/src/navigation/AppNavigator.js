import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AccueilStack from './AccueilStack';
import ProfilScreen from '../screens/ProfilScreen';
import { COULEURS } from '../styles/couleurs';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: COULEURS.primaire,
        tabBarInactiveTintColor: COULEURS.muted,
      }}
    >
      <Tab.Screen
        name="TachesTab"
        component={AccueilStack}
        options={{ title: 'Tâches', headerShown: false }}
      />
      <Tab.Screen
        name="Profil"
        component={ProfilScreen}
        options={{ title: 'Profil' }}
      />
    </Tab.Navigator>
  );
}