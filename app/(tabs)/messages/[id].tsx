import React, { useState, useCallback, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Platform, KeyboardAvoidingView, ActivityIndicator } from 'react-native';
import { GiftedChat, Bubble, InputToolbar, Send, Day } from 'react-native-gifted-chat';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../../contexts/AuthContext';
import { api } from '../../../services/api';
import { useTranslation } from 'react-i18next';

export default function DirectChatScreen() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const { t } = useTranslation();
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [partnerName, setPartnerName] = useState(t('messages.loading'));

  useEffect(() => {
    const fetchChatData = async () => {
       try {
         const userRes = await api.get(`/user/${id}`);
         setPartnerName(`${userRes.data.data.prenom} ${userRes.data.data.nom}`);

         const chatRes = await api.get(`/chat/${id}`);
         const mapped = chatRes.data.data.map((m: any) => ({
           _id: m.id,
           text: m.content,
           createdAt: new Date(m.createdAt),
           user: { _id: m.senderId },
         })).reverse();
         
         setMessages(mapped);
       } catch (e) {
         console.error('--- Error fetching chat data:', e);
       } finally {
         setLoading(false);
       }
    };
    fetchChatData();
  }, [id, t]);

  const onSend = useCallback(async (newMessages: any[] = []) => {
    const msg = newMessages[0];
    setMessages((previousMessages: any) => GiftedChat.append(previousMessages, newMessages));
    
    try {
      await api.post('/chat', {
        content: msg.text,
        receiverId: Number(id),
        role: 'USER',
        status: 'SENT',
        senderId: user?.id
      });
    } catch (e) {
      console.error('--- Error sending message:', e);
    }
  }, [id, user]);

  const renderBubble = (props: any) => (
    <Bubble
      {...props}
      wrapperStyle={{
        right: { backgroundColor: '#E05A29', borderRadius: 15, borderBottomRightRadius: 2, padding: 5 },
        left: { backgroundColor: '#FFFFFF', borderRadius: 15, borderBottomLeftRadius: 2, padding: 5, elevation: 1 },
      }}
      textStyle={{
        right: { color: '#FFF' },
        left: { color: '#132436' },
      }}
    />
  );

  const renderInputToolbar = (props: any) => (
    <InputToolbar
      {...props}
      containerStyle={styles.inputToolbar}
      primaryStyle={{ alignItems: 'center' }}
    />
  );

  const renderSend = (props: any) => (
    <Send {...props} containerStyle={styles.sendContainer}>
      <Ionicons name="send" size={24} color="#E05A29" />
    </Send>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color="#132436" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.partnerName}>{partnerName}</Text>
          <Text style={styles.statusText}>{t('messages.online')}</Text>
        </View>
        <View style={{ width: 28 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color="#E05A29" />
        </View>
      ) : (
        <KeyboardAvoidingView 
          style={{ flex: 1 }} 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
          <GiftedChat
            messages={messages}
            onSend={msgs => onSend(msgs)}
            user={{ _id: user?.id || 1 }}
            // @ts-ignore
            placeholder={t('messages.input_placeholder')}
            textInputStyle={{ color: '#000000', fontSize: 16, lineHeight: 20, paddingTop: 10, paddingBottom: 10 }}
            textInputProps={{
              style: { color: '#000000', height: 'auto', minHeight: 40 },
              placeholderTextColor: '#666666'
            }}
            renderBubble={renderBubble}
            renderInputToolbar={renderInputToolbar}
            renderSend={renderSend}
            alwaysShowSend
            scrollToBottom
            bottomOffset={0}
          />
        </KeyboardAvoidingView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2ECEC' },
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 50, paddingBottom: 15,
    backgroundColor: '#F2ECEC', borderBottomWidth: 1, borderBottomColor: 'rgba(19,36,54,0.05)',
  },
  backBtn: { padding: 5 },
  headerInfo: { flex: 1, marginLeft: 10 },
  partnerName: { fontSize: 16, fontWeight: '800', color: '#132436' },
  statusText: { fontSize: 12, color: '#4CAF50', fontWeight: '600' },
  callBtn: { padding: 5 },
  inputToolbar: {
    backgroundColor: '#FFFFFF', borderTopWidth: 0, paddingHorizontal: 10, paddingVertical: 5,
    shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 5,
  },
  sendContainer: { justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
