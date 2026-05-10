import React, { useState, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Platform, KeyboardAvoidingView } from 'react-native';
import { GiftedChat, Bubble, InputToolbar, Send, Day } from 'react-native-gifted-chat';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { fetchAIResponse } from '../../../services/aiService';
import { useTranslation } from 'react-i18next';

export default function ChatScreen() {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<any[]>([
    {
      _id: '1',
      text: t('chat_screen.welcome'),
      createdAt: new Date(),
      user: { _id: 2, name: 'Arenai IA' },
    },
  ]);

  const onSend = useCallback(async (newMessages: any[] = []) => {
    setMessages((previousMessages: any) => GiftedChat.append(previousMessages, newMessages));
    
    const aiResponse = await fetchAIResponse(GiftedChat.append(messages, newMessages));
    
    const botMessage = {
      _id: Math.random().toString(),
      text: aiResponse,
      createdAt: new Date(),
      user: { _id: 2, name: 'Arenai IA' },
    };
    
    setMessages((previous: any) => GiftedChat.append(previous, [botMessage]));
  }, [messages]);

  const renderBubble = (props: any) => {
    return (
      <Bubble
        {...props}
        wrapperStyle={{
          right: {
            backgroundColor: '#E05A29', 
            borderBottomRightRadius: 0,
            borderRadius: 15,
            padding: 5,
          },
          left: {
            backgroundColor: '#FFFFFF', 
            borderBottomLeftRadius: 0,
            borderRadius: 15,
            padding: 5,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.05,
            shadowRadius: 5,
            elevation: 2,
          },
        }}
        textStyle={{
          right: { color: '#FFF' },
          left: { color: '#132436' },
        }}
      />
    );
  };

  const renderInputToolbar = (props: any) => {
    return (
      <InputToolbar
        {...props}
        containerStyle={{
          backgroundColor: '#FFFFFF',
          borderTopWidth: 0,
          paddingHorizontal: 10,
          paddingVertical: 5,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.05,
          shadowRadius: 10,
          elevation: 5,
        }}
        primaryStyle={{ alignItems: 'center' }}
      />
    );
  };

  const renderSend = (props: any) => {
    return (
      <Send {...props} containerStyle={{ justifyContent: 'center', alignItems: 'center', marginRight: 10 }}>
        <Ionicons name="send" size={24} color="#E05A29" />
      </Send>
    );
  };

  const renderDay = (props: any) => {
    return <Day {...props} textStyle={{ color: '#132436', opacity: 0.5, fontWeight: 'bold' }} />;
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#F2ECEC' }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color="#132436" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
           <Ionicons name="sparkles" size={20} color="#9C90FC" style={{ marginRight: 8 }} />
           <Text style={styles.headerTitle}>{t('chat_screen.title')}</Text>
        </View>
        <View style={{ width: 28 }} />
      </View>

      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <GiftedChat
          messages={messages}
          onSend={messages => onSend(messages)}
          user={{ _id: 1 }}
          // @ts-ignore
          placeholder={t('chat_screen.placeholder')}
          textInputStyle={{ color: '#000000', fontSize: 16, lineHeight: 20, paddingTop: 10, paddingBottom: 10 }}
          textInputProps={{
            style: { color: '#000000', height: 'auto', minHeight: 40 },
            placeholderTextColor: '#666666'
          }}
          renderBubble={renderBubble}
          renderInputToolbar={renderInputToolbar}
          renderSend={renderSend}
          renderDay={renderDay}
          alwaysShowSend
          alignTop={true}
          bottomOffset={0}
        />
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F2ECEC',
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(19, 36, 54, 0.05)',
  },
  backButton: {
    padding: 5,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#132436',
  }
});
