import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Modal, Pressable, ActivityIndicator, Animated
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatFAB } from '../../components/ui/ChatFAB';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import { useTranslation } from 'react-i18next';
import { fetchDashboardAIResponse } from '../../services/aiService';
import * as Haptics from 'expo-haptics';

type Business = { id: number; nom: string; activiter: string; investisseur?: number };
type Emploi = { id: number; titre: string; description: string; status: string };

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [emplois, setEmplois] = useState<Emploi[]>([]);
  const [loadingBiz, setLoadingBiz] = useState(true);
  const [loadingEmp, setLoadingEmp] = useState(true);

  // AI Search states
  const [aiQuery, setAiQuery] = useState('');
  const [aiResult, setAiResult] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const [activeCat, setActiveCat] = useState('business_idea');

  const categories = [
    { id: 'business_idea', label: 'Business', icon: 'bulb-outline' },
    { id: 'job_tips', label: 'Emploi', icon: 'briefcase-outline' },
    { id: 'general', label: 'Conseils', icon: 'sparkles-outline' },
  ];

  const handleAISearch = async (queryOverride?: string) => {
    const query = queryOverride || aiQuery;
    if (!query.trim()) return;
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoadingAI(true);
    setAiResult('');
    try {
      const res = await fetchDashboardAIResponse(query, activeCat);
      setAiResult(res);
    } catch (err) {
      setAiResult("Désolé, je ne peux pas répondre pour le moment.");
    } finally {
      setLoadingAI(false);
    }
  };

  useEffect(() => {
    api.get('/businesses')
      .then(r => setBusinesses(r.data.slice(0, 3)))
      .catch(() => {})
      .finally(() => setLoadingBiz(false));

    api.get('/emplois')
      .then(r => setEmplois(r.data.slice(0, 3)))
      .catch(() => {})
      .finally(() => setLoadingEmp(false));
  }, []);

  const navItems = [
    { label: t('nav.dashboard'), icon: 'home-outline', route: '/(tabs)' },
    { label: t('nav.businesses'), icon: 'business-outline', route: '/business' },
    { label: t('nav.jobs'), icon: 'briefcase-outline', route: '/emploi' },
    { label: t('nav.messages'), icon: 'chatbubbles-outline', route: '/messages' },
    { label: t('nav.profile'), icon: 'person-outline', route: '/profile' },
    { label: t('nav.chat'), icon: 'chatbubble-ellipses-outline', route: '/chat' },
  ];

  return (
    <View style={styles.container}>
      {}
      <Modal visible={sidebarOpen} transparent animationType="none" onRequestClose={() => setSidebarOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setSidebarOpen(false)} />
        <View style={styles.sidebar}>
          <SafeAreaView style={{ flex: 1 }}>
            {}
            <View style={styles.sidebarHeader}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>{user?.prenom?.[0]?.toUpperCase() || user?.nom?.[0]?.toUpperCase() || '?'}</Text>
              </View>
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.sidebarName}>{user?.prenom} {user?.nom}</Text>
                <Text style={styles.sidebarEmail}>{user?.email}</Text>
              </View>
            </View>

            <View style={styles.sidebarDivider} />

            {}
            {navItems.map((item) => (
              <TouchableOpacity
                key={item.route}
                style={styles.navItem}
                onPress={() => {
                  setSidebarOpen(false);
                  router.push(item.route as any);
                }}
              >
                <Ionicons name={item.icon as any} size={22} color="#132436" />
                <Text style={styles.navLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}

            <View style={styles.sidebarDivider} />

            {}
            <TouchableOpacity style={[styles.navItem, { marginTop: 'auto' }]} onPress={logout}>
              <Ionicons name="log-out-outline" size={22} color="#E05A29" />
              <Text style={[styles.navLabel, { color: '#E05A29' }]}>{t('nav.logout')}</Text>
            </TouchableOpacity>
          </SafeAreaView>
        </View>
      </Modal>

      {}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setSidebarOpen(true)} style={styles.iconBtn}>
          <Ionicons name="menu" size={28} color="#132436" />
        </TouchableOpacity>
        <Text style={styles.greeting}>{t('dashboard.greeting', { name: user?.prenom || user?.nom })}</Text>
        <TouchableOpacity onPress={() => router.push('/profile' as any)} style={styles.iconBtn}>
          <Ionicons name="person-circle" size={32} color="#132436" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {}
        <View style={styles.aiSearch}>
          <Text style={styles.sectionTitle}>{t('dashboard.ask_ai')}</Text>
          
          <View style={styles.catChips}>
            {categories.map(cat => (
              <TouchableOpacity 
                key={cat.id} 
                style={[styles.chip, activeCat === cat.id && styles.activeChip]}
                onPress={() => setActiveCat(cat.id)}
              >
                <Ionicons name={cat.icon as any} size={14} color={activeCat === cat.id ? '#FFF' : '#132436'} />
                <Text style={[styles.chipText, activeCat === cat.id && styles.activeChipText]}>{cat.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.searchContainer}>
            <TextInput
              placeholder={t('dashboard.search_placeholder')}
              style={styles.searchInput}
              placeholderTextColor="rgba(19,36,54,0.4)"
              value={aiQuery}
              onChangeText={setAiQuery}
              onSubmitEditing={() => handleAISearch()}
            />
            <TouchableOpacity 
              style={[styles.searchButton, loadingAI && { opacity: 0.7 }]} 
              onPress={() => handleAISearch()}
              disabled={loadingAI}
            >
              {loadingAI ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <Ionicons name="send" size={20} color="#FFF" />
              )}
            </TouchableOpacity>
          </View>
          
          {aiResult ? (
            <Animated.View style={styles.aiResultContainer}>
              <View style={styles.aiResultHeader}>
                <View style={styles.aiAvatar}>
                   <Ionicons name="sparkles" size={12} color="#FFF" />
                </View>
                <Text style={styles.aiResultTitle}>Arenai Assistant</Text>
              </View>
              <Text style={styles.aiResultText}>{aiResult}</Text>
              <View style={styles.aiResultFooter}>
                <TouchableOpacity onPress={() => setAiResult('')} style={styles.aiResultClose}>
                  <Text style={styles.aiResultCloseText}>Masquer</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          ) : null}
        </View>

        {}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('dashboard.businesses')}</Text>
          <TouchableOpacity onPress={() => router.push('/business' as any)}>
            <Text style={styles.seeAll}>{t('dashboard.see_all')}</Text>
          </TouchableOpacity>
        </View>

        {loadingBiz ? (
          <ActivityIndicator color="#E05A29" style={{ marginBottom: 20 }} />
        ) : businesses.length === 0 ? (
          <Text style={styles.emptyHint}>{t('dashboard.no_biz')}</Text>
        ) : (
          businesses.map((b) => (
            <View key={b.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.tagPill}>
                  <Text style={styles.tagText}>Business</Text>
                </View>
                {b.investisseur != null && (
                  <Text style={styles.investText}>{b.investisseur.toLocaleString()} Ar</Text>
                )}
              </View>
              <Text style={styles.cardTitle}>{b.nom}</Text>
              <Text style={styles.cardSub}>{b.activiter}</Text>
            </View>
          ))
        )}

        {/* Emploi Summary */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('dashboard.jobs')}</Text>
          <TouchableOpacity onPress={() => router.push('/emploi' as any)}>
            <Text style={styles.seeAll}>{t('dashboard.see_all')}</Text>
          </TouchableOpacity>
        </View>

        {loadingEmp ? (
          <ActivityIndicator color="#E05A29" style={{ marginBottom: 20 }} />
        ) : emplois.length === 0 ? (
          <Text style={styles.emptyHint}>{t('dashboard.no_jobs')}</Text>
        ) : (
          emplois.map((e) => (
            <View key={e.id} style={[styles.card, styles.emploiCard]}>
              <View style={styles.cardTop}>
                <View style={[styles.tagPill, { backgroundColor: '#F0EEFF' }]}>
                  <Text style={[styles.tagText, { color: '#9C90FC' }]}>Emploi</Text>
                </View>
                <Text style={styles.emploiStatus}>{e.status}</Text>
              </View>
              <Text style={styles.cardTitle}>{e.titre}</Text>
              <Text style={styles.cardSub} numberOfLines={2}>{e.description}</Text>
            </View>
          ))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <ChatFAB />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2ECEC' },

  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(19,36,54,0.4)' },
  sidebar: {
    position: 'absolute', left: 0, top: 0, bottom: 0, width: '75%',
    backgroundColor: '#F2ECEC',
    shadowColor: '#000', shadowOffset: { width: 4, height: 0 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 15,
  },
  sidebarHeader: { flexDirection: 'row', alignItems: 'center', padding: 24, paddingTop: 20 },
  avatarCircle: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: '#E05A29',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: '#FFF', fontSize: 20, fontWeight: '800' },
  sidebarName: { fontSize: 16, fontWeight: '700', color: '#132436' },
  sidebarEmail: { fontSize: 12, color: '#132436', opacity: 0.5, marginTop: 2 },
  sidebarDivider: { height: 1, backgroundColor: 'rgba(19,36,54,0.08)', marginHorizontal: 20, marginVertical: 8 },
  navItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 14, gap: 16 },
  navLabel: { fontSize: 15, fontWeight: '600', color: '#132436' },

  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 55, paddingBottom: 15,
    backgroundColor: '#F2ECEC',
  },
  iconBtn: { padding: 4 },
  greeting: { fontSize: 17, fontWeight: '700', color: '#132436', flex: 1, textAlign: 'center' },

  scroll: { paddingHorizontal: 20, paddingTop: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#132436' },
  seeAll: { fontSize: 13, fontWeight: '600', color: '#E05A29' },
  emptyHint: { color: '#132436', opacity: 0.4, marginBottom: 20, fontSize: 13 },

  aiSearch: { backgroundColor: '#fff', padding: 20, borderRadius: 24, marginBottom: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 15, elevation: 3 },
  catChips: { flexDirection: 'row', gap: 8, marginTop: 12, marginBottom: 4 },
  chip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: '#F2ECEC', gap: 6 },
  activeChip: { backgroundColor: '#132436' },
  chipText: { fontSize: 11, fontWeight: '700', color: '#132436' },
  activeChipText: { color: '#FFF' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  searchInput: { flex: 1, backgroundColor: '#F2ECEC', padding: 14, borderRadius: 16, marginRight: 10, color: '#132436', fontSize: 14, fontWeight: '500' },
  searchButton: { backgroundColor: '#E05A29', padding: 14, borderRadius: 16, minWidth: 48, justifyContent: 'center', alignItems: 'center' },

  aiResultContainer: {
    marginTop: 20,
    padding: 18,
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(224, 90, 41, 0.1)',
  },
  aiResultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  aiAvatar: {
    width: 24, height: 24, borderRadius: 12, backgroundColor: '#E05A29', justifyContent: 'center', alignItems: 'center'
  },
  aiResultTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#132436',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  aiResultText: {
    fontSize: 14,
    color: '#132436',
    lineHeight: 22,
    opacity: 0.9,
  },
  aiResultFooter: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: 'rgba(19, 36, 54, 0.05)',
    paddingTop: 10,
  },
  aiResultClose: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  aiResultCloseText: {
    fontSize: 12,
    color: '#E05A29',
    fontWeight: '700',
  },

  card: {
    backgroundColor: '#fff', padding: 18, borderRadius: 20, marginBottom: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2,
  },
  emploiCard: {},
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  tagPill: { backgroundColor: '#FFF0E8', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { color: '#E05A29', fontWeight: '700', fontSize: 11 },
  investText: { color: '#9C90FC', fontWeight: '700', fontSize: 12 },
  emploiStatus: { color: '#132436', opacity: 0.5, fontSize: 11, fontWeight: '600' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#132436', marginBottom: 4 },
  cardSub: { fontSize: 13, color: '#132436', opacity: 0.55, lineHeight: 18 },
});