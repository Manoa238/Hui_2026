import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { api } from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';

type Emploi = {
  id: number;
  titre: string;
  description: string;
  status: string;
  datePublication: string;
  sender: { nom: string; prenom: string };
};

export default function EmploiScreen() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const [emplois, setEmplois] = useState<Emploi[]>([]);
  const [appliedIds, setAppliedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'ouvert':
      case 'misokatra': 
        return { bg: '#E8F5E9', text: '#388E3C', label: t('jobs.status.open') };
      case 'fermé':
      case 'mikatona': 
        return { bg: '#FFEBEE', text: '#C62828', label: t('jobs.status.closed') };
      default: 
        return { bg: '#F3E5F5', text: '#7B1FA2', label: status };
    }
  };

  const fetchEmplois = async () => {
    try {
      setError(null);
      const [empRes, candRes] = await Promise.all([
        api.get('/emplois'),
        api.get('/candidatures/me').catch(() => ({ data: { data: [] } }))
      ]);
      
      setEmplois(empRes.data);
      const ids = candRes.data.data.map((c: any) => c.emploiId);
      setAppliedIds(ids);
    } catch (e: any) {
      console.error('--- Error fetching jobs/candidatures:', e);
      setError(t('jobs.error_load'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchEmplois(); }, []);

  const onRefresh = () => { setRefreshing(true); fetchEmplois(); };

  const renderItem = ({ item }: { item: Emploi }) => {
    const color = statusColor(item.status);
    const hasApplied = appliedIds.includes(item.id);
    const locale = i18n.language === 'mg' ? 'mg-MG' : 'fr-FR';
    const date = new Date(item.datePublication).toLocaleDateString(locale, {
      day: 'numeric', month: 'short', year: 'numeric'
    });
    return (
      <TouchableOpacity onPress={() => router.push(`/emploi/${item.id}` as any)}>
        <View style={[styles.card, hasApplied && styles.appliedCard]}>
          <View style={styles.cardHeader}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={[styles.statusBadge, { backgroundColor: color.bg }]}>
                <Text style={[styles.statusText, { color: color.text }]}>{color.label}</Text>
              </View>
              {hasApplied && (
                <View style={styles.appliedBadge}>
                  <Ionicons name="checkmark-circle" size={14} color="#FFF" />
                  <Text style={styles.appliedText}>{t('jobs.applied')}</Text>
                </View>
              )}
            </View>
            <Text style={styles.dateText}>{date}</Text>
          </View>
          <Text style={styles.cardTitle}>{item.titre}</Text>
          <Text style={styles.cardDesc} numberOfLines={3}>{item.description}</Text>
          <View style={styles.cardFooter}>
            <Ionicons name="person-circle-outline" size={16} color="#132436" style={{ opacity: 0.4 }} />
            <Text style={styles.cardOwner}>{item.sender?.prenom} {item.sender?.nom}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color="#132436" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('jobs.title')}</Text>
        {user?.role === 'RECRUITER' ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity onPress={() => router.push('/emploi/manage' as any)} style={styles.addBtn}>
              <Ionicons name="list-circle" size={28} color="rgba(19, 36, 54, 0.7)" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/emploi/create' as any)} style={styles.addBtn}>
              <Ionicons name="add-circle" size={28} color="#E05A29" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ width: 28 }} />
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#E05A29" />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Ionicons name="cloud-offline-outline" size={50} color="#132436" style={{ opacity: 0.3 }} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={fetchEmplois} style={styles.retryBtn}>
            <Text style={styles.retryText}>{t('jobs.retry')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={emplois}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E05A29" />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Ionicons name="briefcase-outline" size={50} color="#132436" style={{ opacity: 0.2 }} />
              <Text style={styles.emptyText}>{t('jobs.empty')}</Text>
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
    backgroundColor: '#F2ECEC',
    borderBottomWidth: 1, borderBottomColor: 'rgba(19,36,54,0.05)',
  },
  backBtn: { padding: 5 },
  addBtn: { padding: 5 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#132436' },
  list: { padding: 20, paddingBottom: 100 },
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20,
    marginBottom: 15, shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06,
    shadowRadius: 10, elevation: 3,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  statusBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontWeight: '700', fontSize: 11 },
  dateText: { fontSize: 11, color: '#132436', opacity: 0.4 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#132436', marginBottom: 6 },
  cardDesc: { fontSize: 13, color: '#132436', opacity: 0.6, lineHeight: 20, marginBottom: 12 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardOwner: { fontSize: 12, color: '#132436', opacity: 0.4 },
  appliedCard: { borderColor: '#E05A29', borderLeftWidth: 4 },
  appliedBadge: { 
    backgroundColor: '#388E3C', borderRadius: 8, paddingHorizontal: 10, 
    paddingVertical: 4, flexDirection: 'row', alignItems: 'center', gap: 4 
  },
  appliedText: { color: '#FFF', fontWeight: '700', fontSize: 11 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40, marginTop: 60 },
  errorText: { color: '#132436', opacity: 0.5, marginTop: 12, textAlign: 'center' },
  retryBtn: { marginTop: 16, backgroundColor: '#E05A29', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  retryText: { color: '#FFF', fontWeight: '700' },
  emptyText: { color: '#132436', opacity: 0.4, marginTop: 12 },
});
