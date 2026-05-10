import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MagicButton } from '../components/ui/MagicButton';
import { router, Redirect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../contexts/AuthContext';
import { ActivityIndicator } from 'react-native';

export default function LandingPage() {
  const { token, isLoading } = useAuth();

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
          <Text style={styles.title}>Hui_2026</Text>
          <Text style={styles.tagline}>L'IA au service de votre business.</Text>
        </View>

        {}
        <View style={styles.footer}>
          <MagicButton 
            title="Se connecter" 
            onPress={() => router.push('/login')} 
          />

          <View style={styles.registerBox}>
            <Text style={styles.simpleText}>Nouveau ? </Text>
            <TouchableOpacity onPress={() => router.push('/register')}>
              <Text style={styles.linkText}>Créer un compte</Text>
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
});