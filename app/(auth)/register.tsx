import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons'; 
import { InputField } from '../../components/ui/InputField'; 
import { MagicButton } from '../../components/ui/MagicButton'; 
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const Colors = {
  background: '#F2ECEC',
  primary: '#E05A29',
  navy: '#132436',
  lavender: '#9C90FC',
};

export default function RegisterScreen() {
  const [selectedRole, setSelectedRole] = React.useState<string | null>(null);
  const [nom, setNom] = React.useState('');
  const [prenom, setPrenom] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [telephone, setTelephone] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  
  const { login } = useAuth();

  const handleRoleSelect = (role: string) => {
    setSelectedRole(role);
  };

  const handleRegister = async () => {
    if (!selectedRole || !nom || !prenom || !email || !password) {
      setError('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Mapping des rôles UI vers les rôles DB
      const dbRole = selectedRole === 'jobseeker' ? 'USER' : 'RECRUITER';
      
      const response = await api.post('/register', {
        nom,
        prenom,
        email,
        telephone,
        password,
        status: selectedRole,
        role: dbRole
      });

      if (response.data && response.data.user) {
        const loginResponse = await api.post('/login', { email, password });
        if (loginResponse.data && loginResponse.data.token) {
           await login(loginResponse.data.token, loginResponse.data.user);
           router.replace('/(tabs)');
        } else {
           router.replace('/(auth)/login');
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1, backgroundColor: '#F2ECEC' }}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Image 
          source={require('../../assets/images/arenai.jpeg')} 
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.title}>Créer votre compte</Text>
        <Text style={styles.subtitle}>Choisissez votre rôle pour commencer</Text>

        <View style={styles.rolesContainer}>
          <TouchableOpacity 
            style={[styles.roleButton, selectedRole === 'investor' && styles.selectedRole]}
            onPress={() => handleRoleSelect('investor')}
          >
            {selectedRole === 'investor' ? (
              <Ionicons name="star" size={24} color={Colors.lavender} style={styles.roleIcon} />
            ) : (
              <Ionicons name="star-outline" size={24} color={Colors.navy} style={styles.roleIcon} />
            )}
            <Text style={[styles.roleText, selectedRole === 'investor' && styles.selectedRoleText]}>
              Investisseur
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.roleButton, selectedRole === 'business' && styles.selectedRole]}
            onPress={() => handleRoleSelect('business')}
          >
            {selectedRole === 'business' ? (
              <Ionicons name="briefcase" size={24} color={Colors.lavender} style={styles.roleIcon} />
            ) : (
              <Ionicons name="briefcase-outline" size={24} color={Colors.navy} style={styles.roleIcon} />
            )}
            <Text style={[styles.roleText, selectedRole === 'business' && styles.selectedRoleText]}>
              Société
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.roleButton, selectedRole === 'jobseeker' && styles.selectedRole]}
            onPress={() => handleRoleSelect('jobseeker')}
          >
            {selectedRole === 'jobseeker' ? (
              <Ionicons name="person-add" size={24} color={Colors.lavender} style={styles.roleIcon} />
            ) : (
              <Ionicons name="person-add-outline" size={24} color={Colors.navy} style={styles.roleIcon} />
            )}
            <Text style={[styles.roleText, selectedRole === 'jobseeker' && styles.selectedRoleText]}>
              Recherche d'emploi
            </Text>
          </TouchableOpacity>
          
          {}
        </View>

        {}
        <View style={styles.inputGroup}>
          <InputField 
            label="Nom" 
            placeholder="Votre nom" 
            icon={<Ionicons name="person-outline" size={20} color="#E05A29" />} 
            value={nom}
            onChangeText={setNom}
          />
          <InputField 
            label="Prénom" 
            placeholder="Votre prénom" 
            icon={<Ionicons name="person-outline" size={20} color="#E05A29" />} 
            value={prenom}
            onChangeText={setPrenom}
          />
          <InputField 
            label="Email" 
            placeholder="votre@email.com" 
            keyboardType="email-address" 
            icon={<Ionicons name="mail-outline" size={20} color="#E05A29" />} 
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />
          <InputField 
            label="Téléphone" 
            placeholder="Votre numéro (optionnel)" 
            keyboardType="phone-pad" 
            icon={<Ionicons name="call-outline" size={20} color="#E05A29" />} 
            value={telephone}
            onChangeText={setTelephone}
          />
          <InputField 
            label="Mot de passe" 
            placeholder="*********" 
            secureTextEntry 
            icon={<Ionicons name="lock-closed-outline" size={20} color="#E05A29" />} 
            value={password}
            onChangeText={setPassword}
          />
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        {}
        {loading ? (
          <Text style={{ marginTop: 20, color: '#E05A29' }}>Inscription en cours...</Text>
        ) : (
          <MagicButton 
            title="S'inscrire" 
            onPress={handleRegister} 
          />
        )}

        {}
        <View style={styles.loginLinkContainer}>
          <Text style={styles.alreadyAccountText}>Déjà inscrit ? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.loginLinkText}>Se connecter</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    backgroundColor: '#F2ECEC',
    padding: 30,
    paddingTop: 50,
  },
  logo: {
    width: 70,
    height: 70,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#132436',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#132436',
    opacity: 0.6,
    marginBottom: 30,
  },
  rolesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 30,
    flexWrap: 'wrap', 
    gap: 15,
  },
  roleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E05A29', 
    backgroundColor: '#F2ECEC',
    minWidth: 150, 
    justifyContent: 'center',
  },
  errorText: { color: 'red', marginTop: 10, marginBottom: 10, textAlign: 'center' },
  selectedRole: {
    backgroundColor: '#E05A29', 
    borderColor: '#E05A29',
  },
  roleIcon: {
    marginRight: 10,
  },
  roleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#132436',
  },
  selectedRoleText: {
    color: '#F2ECEC', 
  },
  inputGroup: {
    width: '100%',
  },
  loginLinkContainer: {
    flexDirection: 'row',
    marginTop: 20,
  },
  alreadyAccountText: {
    fontSize: 14,
    color: '#132436',
    opacity: 0.6,
  },
  loginLinkText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#E05A29', 
    textDecorationLine: 'underline',
  },
});