import React from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { COULEURS } from '../styles/couleurs';

export default function TacheCard({ titre, categorie, terminee, onBasculer, onSupprimer }) {
  return (
    <View style={styles.carte}>
      <View style={styles.rangeeHaut}>
        <Text style={[styles.titre, terminee && styles.texteBarre]}>
          {titre}
        </Text>
        <View style={styles.badge}>
          <Text style={styles.texteBadge}>{categorie}</Text>
        </View>
      </View>

      <View style={styles.rangeeBas}>
        <Pressable 
          style={[styles.boutonStatut, terminee ? styles.boutonTerminee : styles.boutonAFaire]} 
          onPress={(e) => {
            e.stopPropagation();
            onBasculer();
          }}
        >
          <Text style={[styles.texteStatut, terminee ? styles.texteTerminee : styles.texteAFaire]}>
            {terminee ? '✓ Terminée' : '○ À faire'}
          </Text>
        </Pressable>

        {onSupprimer && (
          <Pressable 
            style={styles.boutonSupprimer}
            onPress={(e) => {
              e.stopPropagation();
              onSupprimer();
            }}
          >
            <Text style={styles.texteSupprimer}>Supprimer</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    backgroundColor: COULEURS.blanc,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    marginBottom: 10,
  },
  rangeeHaut: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titre: {
    fontSize: 17,
    fontWeight: 'bold',
    color: COULEURS.texte,
    flex: 1,
    marginRight: 10,
  },
  texteBarre: {
    textDecorationLine: 'line-through',
    color: COULEURS.muted,
  },
  badge: {
    backgroundColor: '#E0F7FA',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  texteBadge: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#00ACC1',
  },
  rangeeBas: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  boutonStatut: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  boutonTerminee: {
    backgroundColor: '#E8F5E9',
    borderColor: '#A5D6A7',
  },
  boutonAFaire: {
    backgroundColor: '#FFF3E0',
    borderColor: '#FFE0B2',
  },
  texteStatut: {
    fontSize: 13,
    fontWeight: '600',
  },
  texteTerminee: {
    color: '#2E7D32',
  },
  texteAFaire: {
    color: '#EF6C00',
  },
  boutonSupprimer: {
    paddingVertical: 4,
  },
  texteSupprimer: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E53935',
  },
});