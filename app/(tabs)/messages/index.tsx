import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, RefreshControl, Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { api } from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';

type Conversation = {
  id: number;
  name: string;
  lastMessage: string;
  time: string;
  unread?: number;
  type: 'PERSON' | 'BUSINESS';
};

export default function MessagesScreen() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchConversations = async () => {
    try {
      const res = await api.get('/chat/list');
      const mapped: Conversation[] = res.data.data.map((item: any) => ({
        id: item.id,
        name: `${item.prenom} ${item.nom}`,
        lastMessage: item.lastMessage,
        time: item.createdAt ? new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
        type: 'PERSON' 
      }));
      setConversations(mapped);
    } catch (e) {
      console.error('--- Error fetching conversations:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchConversations();
  };

  const renderItem = ({ item }: { item: Conversation }) => (
    <TouchableOpacity
      style={styles.convItem}
      onPress={() => router.push(`/messages/${item.id}` as any)}
    >
      <View style={[styles.avatar, { backgroundColor: item.type === 'BUSINESS' ? '#9C90FC' : '#E05A29' }]}>
        <Text style={styles.avatarText}>{item.name[0]}</Text>
      </View>
      <View style={styles.convContent}>
        <View style={styles.convHeader}>
          <Text style={styles.convName}>{item.name}</Text>
          <Text style={styles.convTime}>{item.time}</Text>
        </View>
        <View style={styles.convFooter}>
          <Text style={styles.lastMessage} numberOfLines={1}>{item.lastMessage}</Text>
          {item.unread ? (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{item.unread}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color="#132436" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('messages.title')}</Text>
        <TouchableOpacity style={styles.newBtn} onPress={() => router.push('/messages/new' as any)}>
          <Ionicons name="create-outline" size={24} color="#132436" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#E05A29" />
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E05A29" />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Ionicons name="chatbubbles-outline" size={50} color="#132436" style={{ opacity: 0.2 }} />
              <Text style={styles.emptyText}>{t('messages.empty')}</Text>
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
  newBtn: { padding: 5 },
  list: { paddingVertical: 10 },
  convItem: {
    flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 15,
    backgroundColor: '#FFF', marginBottom: 1, alignItems: 'center',
  },
  avatar: {
    width: 55, height: 55, borderRadius: 27.5,
    justifyContent: 'center', alignItems: 'center', marginRight: 15,
  },
  avatarText: { color: '#FFF', fontSize: 20, fontWeight: '700' },
  convContent: { flex: 1 },
  convHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  convName: { fontSize: 16, fontWeight: '700', color: '#132436' },
  convTime: { fontSize: 12, color: '#132436', opacity: 0.4 },
  convFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  lastMessage: { fontSize: 14, color: '#132436', opacity: 0.6, flex: 1, marginRight: 10 },
  unreadBadge: {
    backgroundColor: '#E05A29', width: 20, height: 20, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center',
  },
  unreadText: { color: '#FFF', fontSize: 10, fontWeight: '800' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyText: { color: '#132436', opacity: 0.4, marginTop: 12 },
});
