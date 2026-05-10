import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, RefreshControl, Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { api } from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';

type MyJob = {
  id: number;
  titre: string;
  status: string;
  datePublication: string;
  _count: { candidatures: number };
};

export default function ManageJobsScreen() {
  const [jobs, setJobs] = useState<MyJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMyJobs = async () => {
    try {
      const res = await api.get('/emplois/me');
      setJobs(res.data);
    } catch (e) {
      console.error(e);
      Alert.alert('Erreur', 'Impossible de charger vos offres.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchMyJobs(); }, []);

  const onRefresh = () => { setRefreshing(true); fetchMyJobs(); };

  const handleDelete = (id: number) => {
    Alert.alert(
      'Supprimer',
      'Voulez-vous vraiment supprimer cette offre ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Supprimer', 
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/emplois/${id}`);
              setJobs(jobs.filter(j => j.id !== id));
            } catch (e) {
              Alert.alert('Erreur', 'Impossible de supprimer l\'offre.');
            }
          }
        }
      ]
    );
  };

  const renderItem = ({ item }: { item: MyJob }) => (
    <View style={styles.card}>
      <View style={styles.cardInfo}>
        <Text style={styles.jobTitle}>{item.titre}</Text>
        <Text style={styles.jobDate}>Publié le {new Date(item.datePublication).toLocaleDateString()}</Text>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Ionicons name="people-outline" size={16} color="#132436" opacity={0.6} />
            <Text style={styles.statText}>{item._count.candidatures} candidatures</Text>
          </View>
          <View style={[styles.statusBadge, item.status.toLowerCase() === 'open' ? styles.statusOpen : styles.statusClosed]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.actions}>
        <TouchableOpacity 
          style={styles.actionBtn}
          onPress={() => router.push(`/emploi/candidates/${item.id}` as any)}
        >
          <Ionicons name="eye-outline" size={22} color="#132436" />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.actionBtn}
          onPress={() => handleDelete(item.id)}
        >
          <Ionicons name="trash-outline" size={22} color="#C62828" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color="#132436" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mes Offres d'Emploi</Text>
        <TouchableOpacity onPress={() => router.push('/emploi/create' as any)}>
          <Ionicons name="add-circle" size={28} color="#E05A29" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 50 }} color="#E05A29" />
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="briefcase-outline" size={60} color="#132436" opacity={0.1} />
              <Text style={styles.emptyText}>Vous n'avez pas encore publié d'offre.</Text>
              <TouchableOpacity style={styles.createBtn} onPress={() => router.push('/emploi/create' as any)}>
                <Text style={styles.createBtnText}>Publier ma première offre</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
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
  list: { padding: 20 },
  card: {
    backgroundColor: '#FFF', borderRadius: 20, padding: 20, marginBottom: 15,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5,
  },
  cardInfo: { flex: 1 },
  jobTitle: { fontSize: 16, fontWeight: '700', color: '#132436', marginBottom: 4 },
  jobDate: { fontSize: 12, color: '#132436', opacity: 0.5, marginBottom: 10 },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { fontSize: 12, color: '#132436', fontWeight: '600' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  statusOpen: { backgroundColor: '#E8F5E9' },
  statusClosed: { backgroundColor: '#FFEBEE' },
  statusText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  actions: { flexDirection: 'row', gap: 10 },
  actionBtn: { padding: 8, backgroundColor: '#F2ECEC', borderRadius: 10 },
  empty: { alignItems: 'center', marginTop: 100, padding: 40 },
  emptyText: { textAlign: 'center', color: '#132436', opacity: 0.4, marginTop: 20, marginBottom: 30 },
  createBtn: { backgroundColor: '#E05A29', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12 },
  createBtnText: { color: '#FFF', fontWeight: '700' },
});
