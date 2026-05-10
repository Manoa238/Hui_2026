import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MagicButton } from '../components/ui/MagicButton';
import { router, Redirect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../contexts/AuthContext';
import { ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';

export default function LandingPage() {
  const { token, isLoading } = useAuth();
  const { t, i18n } = useTranslation();

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#E05A29" />
      </SafeAreaView>
    );
  }

  if (token) {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.content}>
        
        {}
        <View style={styles.logoContainer}>
          <Image 
            source={require('../assets/images/arenai.jpeg')} 
            style={styles.logo}
            resizeMode="cover"
          />
        </View>

        {}
        <View style={styles.textSection}>
          <Text style={styles.title}>{t('landing.title')}</Text>
          <Text style={styles.tagline}>{t('landing.tagline')}</Text>
        </View>

        {}
        <View style={styles.footer}>
          <MagicButton 
            title={t('landing.login')} 
            onPress={() => router.push('/login')} 
          />

          <View style={styles.registerBox}>
            <Text style={styles.simpleText}>{t('landing.new_here')}</Text>
            <TouchableOpacity onPress={() => router.push('/register')}>
              <Text style={styles.linkText}>{t('landing.create_account')}</Text>
            </TouchableOpacity>
          </View>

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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2ECEC', 
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-around', 
    paddingHorizontal: 40,
    paddingVertical: 50,
  },
  logoContainer: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 5,
  },
  logo: {
    width: 110,
    height: 110,
    borderRadius: 35,
  },
  textSection: {
    alignItems: 'center',
  },
  title: {
    fontSize: 40,
    fontWeight: '900',
    color: '#132436', 
    letterSpacing: -1.5,
  },
  tagline: {
    fontSize: 16,
    color: '#132436',
    opacity: 0.5,
    marginTop: 10,
    textAlign: 'center',
    fontWeight: '500',
  },
  footer: {
    alignItems: 'center',
    width: '100%',
    gap: 20,
  },
  registerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  simpleText: {
    fontSize: 14,
    color: '#132436',
    opacity: 0.6,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#E05A29', 
    textDecorationLine: 'underline',
  },
  langSwitch: { flexDirection: 'row', backgroundColor: 'rgba(19, 36, 54, 0.05)', borderRadius: 10, padding: 2, marginTop: 10 },
  langBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  langBtnActive: { backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  langBtnText: { fontSize: 12, fontWeight: '700', color: '#132436', opacity: 0.4 },
  langBtnTextActive: { color: '#E05A29', opacity: 1 },
});