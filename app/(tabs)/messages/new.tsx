import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, ActivityIndicator, RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { api } from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';

type User = {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  status: string;
};

export default function NewMessageScreen() {
  const { user: currentUser } = useAuth();
  const { t } = useTranslation();
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      const otherUsers = res.data.data.filter((u: User) => u.id !== currentUser?.id);
      setUsers(otherUsers);
      setFilteredUsers(otherUsers);
    } catch (e) {
      console.error('Error fetching users:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    const filtered = users.filter(u => 
      u.nom.toLowerCase().includes(search.toLowerCase()) || 
      u.prenom.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredUsers(filtered);
  }, [search, users]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchUsers();
  };

  const renderItem = ({ item }: { item: User }) => (
    <TouchableOpacity
      style={styles.userItem}
      onPress={() => router.push(`/messages/${item.id}` as any)}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{item.prenom[0]}{item.nom[0]}</Text>
      </View>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.prenom} {item.nom}</Text>
        <Text style={styles.userStatus}>{item.status}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="rgba(19, 36, 54, 0.3)" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="close" size={28} color="#132436" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('messages.new_title')}</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#132436" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder={t('messages.search_placeholder')}
          value={search}
          onChangeText={setSearch}
          placeholderTextColor="rgba(19,36,54,0.4)"
        />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#E05A29" />
        </View>
      ) : (
        <FlatList
          data={filteredUsers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E05A29" />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>{t('messages.empty_users')}</Text>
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
  searchContainer: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    margin: 15, paddingHorizontal: 15, borderRadius: 15, height: 50,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2,
  },
  searchIcon: { marginRight: 10, opacity: 0.5 },
  searchInput: { flex: 1, color: '#132436', fontSize: 15, fontWeight: '600' },
  list: { paddingVertical: 5 },
  userItem: {
    flexDirection: 'row', alignItems: 'center', padding: 15,
    backgroundColor: '#FFF', marginBottom: 1,
  },
  avatar: {
    width: 45, height: 45, borderRadius: 22.5, backgroundColor: '#132436',
    justifyContent: 'center', alignItems: 'center', marginRight: 15,
  },
  avatarText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  userInfo: { flex: 1 },
  userName: { fontSize: 16, fontWeight: '700', color: '#132436' },
  userStatus: { fontSize: 12, color: '#132436', opacity: 0.5, marginTop: 2 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyText: { color: '#132436', opacity: 0.4 },
});
