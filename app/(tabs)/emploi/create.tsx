import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { api } from '../../../services/api';

export default function CreateEmploiScreen() {
  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!titre.trim() || !description.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/emplois', {
        titre,
        description,
        status: 'open'
      });
      
      Alert.alert('Succès', 'Offre d\'emploi publiée avec succès !');
      router.back();
    } catch (e) {
      console.error('--- Error creating job:', e);
      Alert.alert('Erreur', 'Impossible de publier l\'offre.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="close" size={28} color="#132436" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nouvelle Offre</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Titre du poste</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Développeur Fullstack..."
            value={titre}
            onChangeText={setTitre}
            placeholderTextColor="rgba(19,36,54,0.3)"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Décrivez les responsabilités, compétences requises..."
            multiline
            numberOfLines={10}
            value={description}
            onChangeText={setDescription}
            placeholderTextColor="rgba(19,36,54,0.3)"
          />
        </View>

        <TouchableOpacity 
          style={[styles.submitBtn, loading && { opacity: 0.7 }]} 
          onPress={handleCreate}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Text style={styles.submitBtnText}>Publier l'offre</Text>
              <Ionicons name="send" size={20} color="#FFF" />
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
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
  scroll: { padding: 25 },
  inputGroup: { marginBottom: 25 },
  label: { fontSize: 16, fontWeight: '700', color: '#132436', marginBottom: 10 },
  input: {
    backgroundColor: '#FFF', borderRadius: 15, padding: 15,
    fontSize: 16, color: '#132436', borderSize: 1, borderColor: 'rgba(19,36,54,0.1)',
  },
  textArea: { height: 200, textAlignVertical: 'top' },
  submitBtn: {
    backgroundColor: '#E05A29', borderRadius: 15, paddingVertical: 18,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10,
    shadowColor: '#E05A29', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5,
  },
  submitBtnText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
});
