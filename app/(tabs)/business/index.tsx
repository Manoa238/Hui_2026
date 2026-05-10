import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { api } from '../../../services/api';
import { useTranslation } from 'react-i18next';

type Business = {
  id: number;
  nom: string;
  activiter: string;
  investisseur?: number;
  createdAt: string;
  user: { nom: string; prenom: string };
};

export default function BusinessScreen() {
  const { t } = useTranslation();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBusinesses = async () => {
    try {
      setError(null);
      const res = await api.get('/businesses');
      setBusinesses(res.data);
    } catch (e: any) {
      setError(t('business.error_load'));
    } finally {
      setLoading(false);
      refreshing && setRefreshing(false);
    }
  };

  useEffect(() => { fetchBusinesses(); }, []);

  const onRefresh = () => { setRefreshing(true); fetchBusinesses(); };

  const renderItem = ({ item }: { item: Business }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.tagContainer}>
          <Text style={styles.tag}>{t('business.tag')}</Text>
        </View>
        {item.investisseur != null && (
          <View style={styles.investBadge}>
            <Ionicons name="trending-up" size={12} color="#9C90FC" />
            <Text style={styles.investText}>{item.investisseur.toLocaleString()} Ar</Text>
          </View>
        )}
      </View>
      <Text style={styles.cardTitle}>{item.nom}</Text>
      <Text style={styles.cardActivity}>{item.activiter}</Text>
      <View style={styles.cardFooter}>
        <Ionicons name="person-circle-outline" size={16} color="#132436" style={{ opacity: 0.4 }} />
        <Text style={styles.cardOwner}>{item.user?.prenom} {item.user?.nom}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color="#132436" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('business.title')}</Text>
        <View style={{ width: 28 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#E05A29" />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Ionicons name="cloud-offline-outline" size={50} color="#132436" style={{ opacity: 0.3 }} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={fetchBusinesses} style={styles.retryBtn}>
            <Text style={styles.retryText}>{t('business.retry')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={businesses}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E05A29" />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Ionicons name="business-outline" size={50} color="#132436" style={{ opacity: 0.2 }} />
              <Text style={styles.emptyText}>{t('business.empty')}</Text>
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
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#132436' },
  list: { padding: 20, paddingBottom: 100 },
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20,
    marginBottom: 15, shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06,
    shadowRadius: 10, elevation: 3,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  tagContainer: { backgroundColor: '#FFF0E8', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  tag: { color: '#E05A29', fontWeight: '700', fontSize: 11 },
  investBadge: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0EEFF',
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, gap: 4,
  },
  investText: { color: '#9C90FC', fontWeight: '700', fontSize: 11 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#132436', marginBottom: 4 },
  cardActivity: { fontSize: 13, color: '#132436', opacity: 0.6, marginBottom: 12 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardOwner: { fontSize: 12, color: '#132436', opacity: 0.4 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40, marginTop: 60 },
  errorText: { color: '#132436', opacity: 0.5, marginTop: 12, textAlign: 'center' },
  retryBtn: { marginTop: 16, backgroundColor: '#E05A29', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  retryText: { color: '#FFF', fontWeight: '700' },
  emptyText: { color: '#132436', opacity: 0.4, marginTop: 12 },
});
