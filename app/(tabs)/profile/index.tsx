import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  ActivityIndicator, RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '../../../contexts/AuthContext';
import { api } from '../../../services/api';
import { useTranslation } from 'react-i18next';

type UserProfile = {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  status: string;
  long?: number;
  latt?: number;
};

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProfile = async () => {
    if (!user?.id) return;
    try {
      const res = await api.get(`/user/${user.id}`);
      setProfile(res.data.data);
    } catch (e) {
      console.error('Error fetching profile:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProfile();
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#E05A29" />
      </View>
    );
  }

  const InfoRow = ({ icon, label, value, color = '#132436' }: { icon: any, label: string, value: string, color?: string }) => (
    <View style={styles.infoRow}>
      <View style={[styles.iconBox, { backgroundColor: color + '10' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <View style={styles.infoText}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value || t('profile.not_set')}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color="#132436" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('profile.title')}</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E05A29" />}
      >
        {}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {profile?.prenom?.[0]?.toUpperCase() || profile?.nom?.[0]?.toUpperCase()}
              </Text>
            </View>
            <TouchableOpacity style={styles.editBadge}>
              <Ionicons name="camera" size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.userName}>{profile?.prenom} {profile?.nom}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{profile?.status?.toUpperCase()}</Text>
          </View>
        </View>

        {}
        {user?.role === 'RECRUITER' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('profile.recruiter_mgmt')}</Text>
            <View style={styles.card}>
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => router.push('/emploi/manage' as any)}
              >
                <Ionicons name="briefcase-outline" size={20} color="#E05A29" />
                <Text style={styles.menuLabel}>{t('profile.manage_jobs')}</Text>
                <Ionicons name="chevron-forward" size={18} color="#132436" style={{ opacity: 0.3 }} />
              </TouchableOpacity>
              <View style={styles.divider} />
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => router.push('/emploi/create' as any)}
              >
                <Ionicons name="add-circle-outline" size={20} color="#E05A29" />
                <Text style={styles.menuLabel}>{t('profile.post_job')}</Text>
                <Ionicons name="chevron-forward" size={18} color="#132436" style={{ opacity: 0.3 }} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('profile.contact_info')}</Text>
          <View style={styles.card}>
            <InfoRow icon="mail-outline" label="Email" value={profile?.email || ''} color="#9C90FC" />
            <View style={styles.divider} />
            <InfoRow icon="call-outline" label="Téléphone" value={profile?.telephone || ''} color="#E05A29" />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('profile.settings')}</Text>
          <View style={styles.card}>
            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="lock-closed-outline" size={20} color="#132436" style={{ opacity: 0.6 }} />
              <Text style={styles.menuLabel}>{t('profile.change_password')}</Text>
              <Ionicons name="chevron-forward" size={18} color="#132436" style={{ opacity: 0.3 }} />
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="notifications-outline" size={20} color="#132436" style={{ opacity: 0.6 }} />
              <Text style={styles.menuLabel}>{t('profile.notifications')}</Text>
              <Ionicons name="chevron-forward" size={18} color="#132436" style={{ opacity: 0.3 }} />
            </TouchableOpacity>
            <View style={styles.divider} />
            <View style={styles.menuItem}>
              <Ionicons name="language-outline" size={20} color="#132436" style={{ opacity: 0.6 }} />
              <Text style={styles.menuLabel}>{t('profile.language')}</Text>
              <View style={styles.langSwitch}>
                <TouchableOpacity 
                  onPress={() => i18n.changeLanguage('fr')}
                  style={[styles.langBtn, i18n.language === 'fr' && styles.langBtnActive]}
                >
                  <Text style={[styles.langBtnText, i18n.language === 'fr' && styles.langBtnTextActive]}>FR</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => i18n.changeLanguage('mg')}
                  style={[styles.langBtn, i18n.language === 'mg' && styles.langBtnActive]}
                >
                  <Text style={[styles.langBtnText, i18n.language === 'mg' && styles.langBtnTextActive]}>MG</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>{t('profile.logout')}</Text>
        </TouchableOpacity>
        
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2ECEC' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 50, paddingBottom: 15, paddingHorizontal: 20,
    backgroundColor: '#F2ECEC', borderBottomWidth: 1, borderBottomColor: 'rgba(19,36,54,0.05)',
  },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#132436' },
  scrollContent: { padding: 20 },
  
  profileCard: { alignItems: 'center', marginBottom: 30, marginTop: 10 },
  avatarContainer: { position: 'relative', marginBottom: 15 },
  avatar: {
    width: 100, height: 100, borderRadius: 50, backgroundColor: '#E05A29',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#E05A29', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 15, elevation: 10,
  },
  avatarText: { color: '#FFF', fontSize: 36, fontWeight: '800' },
  editBadge: {
    position: 'absolute', bottom: 0, right: 0, backgroundColor: '#132436',
    width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center',
    borderWidth: 3, borderColor: '#F2ECEC',
  },
  userName: { fontSize: 24, fontWeight: '800', color: '#132436', marginBottom: 6 },
  roleBadge: {
    backgroundColor: 'rgba(19, 36, 54, 0.05)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20,
  },
  roleText: { fontSize: 12, fontWeight: '700', color: '#132436', opacity: 0.6, letterSpacing: 1 },
  
  section: { marginBottom: 25 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#132436', marginBottom: 12, marginLeft: 5 },
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 20, padding: 15,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 10, elevation: 2,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  iconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  infoText: { flex: 1 },
  label: { fontSize: 12, color: '#132436', opacity: 0.4, fontWeight: '600', marginBottom: 2 },
  value: { fontSize: 15, fontWeight: '700', color: '#132436' },
  divider: { height: 1, backgroundColor: 'rgba(19, 36, 54, 0.05)', marginLeft: 55 },
  
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: '#132436', marginLeft: 15 },
  
  logoutBtn: {
    backgroundColor: '#FFF', paddingVertical: 16, borderRadius: 20, alignItems: 'center',
    borderWidth: 1, borderColor: '#E05A2930', marginTop: 10,
  },
  logoutText: { color: '#E05A29', fontWeight: '800', fontSize: 16 },
  langSwitch: { flexDirection: 'row', backgroundColor: 'rgba(19, 36, 54, 0.05)', borderRadius: 10, padding: 2 },
  langBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  langBtnActive: { backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  langBtnText: { fontSize: 12, fontWeight: '700', color: '#132436', opacity: 0.4 },
  langBtnTextActive: { color: '#E05A29', opacity: 1 },
});
