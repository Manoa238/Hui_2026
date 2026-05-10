import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, ActivityIndicator, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { api } from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';

type Emploi = {
  id: number;
  titre: string;
  description: string;
  status: string;
  datePublication: string;
  sender: { id: number; nom: string; prenom: string };
};

export default function EmploiDetailsScreen() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const [emploi, setEmploi] = useState<Emploi | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [motivation, setMotivation] = useState('');

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await api.get(`/emplois/${id}`);
        setEmploi(res.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const handleApply = async () => {
    if (!motivation.trim()) {
      Alert.alert('Erreur', 'Veuillez écrire un petit message de motivation.');
      return;
    }
    setApplying(true);
    try {
      await api.post('/candidatures', {
        emploiId: id,
        motivation: motivation
      });
      
      Alert.alert('Succès', 'Votre candidature a été envoyée avec succès !');
      router.back();
    } catch (e) {
      console.error('--- Error applying for job:', e);
      Alert.alert('Erreur', 'Impossible d\'envoyer la candidature.');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#E05A29" />
      </View>
    );
  }

  if (!emploi) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color="#132436" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Détails de l'offre</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <View style={styles.tagPill}>
            <Text style={styles.tagText}>{emploi.status}</Text>
          </View>
          <Text style={styles.title}>{emploi.titre}</Text>
          <View style={styles.posterRow}>
            <Ionicons name="business-outline" size={16} color="#132436" opacity={0.5} />
            <Text style={styles.posterName}>Publié par {emploi.sender?.prenom} {emploi.sender?.nom}</Text>
          </View>
          <View style={styles.divider} />
          <Text style={styles.sectionLabel}>Description du poste</Text>
          <Text style={styles.description}>{emploi.description}</Text>
        </View>

        {emploi.status?.toLowerCase().trim() === 'open' && (
          <View style={styles.applySection}>
            <Text style={styles.sectionLabel}>Postuler à cette offre</Text>
            <Text style={styles.applyHint}>Écrivez un court message pour expliquer pourquoi vous êtes le candidat idéal.</Text>
            <TextInput
              style={styles.input}
              placeholder="Ma motivation..."
              multiline
              numberOfLines={4}
              value={motivation}
              onChangeText={setMotivation}
              placeholderTextColor="rgba(19,36,54,0.3)"
            />
            <TouchableOpacity 
              style={[styles.applyBtn, applying && { opacity: 0.7 }]} 
              onPress={handleApply}
              disabled={applying}
            >
              {applying ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <>
                  <Text style={styles.applyBtnText}>Envoyer ma candidature</Text>
                  <Ionicons name="arrow-forward" size={20} color="#FFF" />
                </>
              )}
            </TouchableOpacity>
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2ECEC' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 50, paddingBottom: 15, paddingHorizontal: 20,
    backgroundColor: '#F2ECEC', borderBottomWidth: 1, borderBottomColor: 'rgba(19,36,54,0.05)',
  },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#132436' },
  scroll: { padding: 20 },
  card: {
    backgroundColor: '#FFF', borderRadius: 25, padding: 25, marginBottom: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 15, elevation: 3,
  },
  tagPill: { backgroundColor: '#E8F5E9', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10, marginBottom: 15 },
  tagText: { color: '#388E3C', fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  title: { fontSize: 22, fontWeight: '800', color: '#132436', marginBottom: 10 },
  posterRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  posterName: { fontSize: 14, color: '#132436', opacity: 0.6, fontWeight: '600' },
  divider: { height: 1, backgroundColor: 'rgba(19,36,54,0.05)', marginVertical: 20 },
  sectionLabel: { fontSize: 16, fontWeight: '700', color: '#132436', marginBottom: 10 },
  description: { fontSize: 15, color: '#132436', opacity: 0.7, lineHeight: 24 },
  applySection: { backgroundColor: '#FFF', borderRadius: 25, padding: 25, elevation: 3 },
  applyHint: { fontSize: 13, color: '#132436', opacity: 0.5, marginBottom: 15 },
  input: {
    backgroundColor: '#F2ECEC', borderRadius: 15, padding: 15, height: 120,
    textAlignVertical: 'top', color: '#132436', fontSize: 15, marginBottom: 20,
  },
  applyBtn: {
    backgroundColor: '#E05A29', borderRadius: 15, paddingVertical: 16,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10,
  },
  applyBtnText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  closedInfo: { 
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFEBEE', 
    padding: 20, borderRadius: 15, borderLeftWidth: 5, borderLeftColor: '#C62828' 
  },
  closedText: { flex: 1, color: '#C62828', fontSize: 14, fontWeight: '600', lineHeight: 20 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
