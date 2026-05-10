import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { router } from 'expo-router';
import { InputField } from '../../components/ui/InputField';
import { MagicButton } from '../../components/ui/MagicButton';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import { useTranslation } from 'react-i18next';

export default function LoginScreen() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      setError(t('login.error_empty'));
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/login', { email, password });
      if (response.data && response.data.token && response.data.user) {
        await login(response.data.token, response.data.user);
        router.replace('/(tabs)');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || t('login.error_login'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.inner}>
          <Text style={styles.title}>{t('login.title')}</Text>
          <Text style={styles.subtitle}>{t('login.subtitle')}</Text>
          
          <InputField 
            label={t('login.email_label')} 
            placeholder={t('login.email_placeholder')} 
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />
          <InputField 
            label={t('login.password_label')} 
            placeholder={t('login.password_placeholder')} 
            secureTextEntry 
            value={password}
            onChangeText={setPassword}
          />

          {error && <Text style={styles.errorText}>{error}</Text>}

          {loading ? (
            <ActivityIndicator size="large" color="#E05A29" style={{ marginTop: 20 }} />
          ) : (
            <MagicButton title={t('login.button')} onPress={handleLogin} />
          )}
          
          <TouchableOpacity onPress={() => router.push('/(auth)/register')} style={styles.linkContainer}>
            <Text style={styles.linkText}>{t('login.no_account')}</Text>
          </TouchableOpacity>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2ECEC' },
  inner: { flex: 1, padding: 30, justifyContent: 'center' },
  title: { fontSize: 32, fontWeight: '800', color: '#132436', marginBottom: 10 },
  subtitle: { fontSize: 16, color: '#132436', opacity: 0.5, marginBottom: 40 },
  errorText: { color: 'red', marginTop: 10, marginBottom: 10, textAlign: 'center' },
  linkContainer: { marginTop: 20, alignItems: 'center' },
  linkText: { color: '#E05A29', textDecorationLine: 'underline' }
});