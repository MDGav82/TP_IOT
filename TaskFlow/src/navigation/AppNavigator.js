import React, { useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AccueilStack from './AccueilStack';
import ProfilScreen from '../screens/ProfilScreen';
import { initialiserNotifications } from '../services/notifications';
import { COULEURS } from '../styles/couleurs';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  // Canal Android "rappels" créé une fois au démarrage
  useEffect(() => {
    initialiserNotifications().catch(() => {});
  }, []);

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