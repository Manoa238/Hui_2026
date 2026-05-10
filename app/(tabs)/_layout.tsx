import { Stack, Redirect } from 'expo-router';
import React from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useAuth } from '../../contexts/AuthContext';

export default function ProtectedLayout() {
  const { token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#E05A29" />
      </View>
    );
  }

  if (!token) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="chat/index" />
      <Stack.Screen name="business/index" />
      <Stack.Screen name="emploi/index" />
      <Stack.Screen name="emploi/create" />
      <Stack.Screen name="emploi/manage" />
      <Stack.Screen name="emploi/[id]" />
      <Stack.Screen name="messages/index" />
      <Stack.Screen name="messages/new" />
      <Stack.Screen name="messages/[id]" />
      <Stack.Screen name="profile/index" />
    </Stack>
  );
}
