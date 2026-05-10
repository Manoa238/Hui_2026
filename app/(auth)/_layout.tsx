import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#F2ECEC', 
        },
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 20,
          color: '#132436', 
        },
        headerTitleAlign: 'center',
        headerBackTitleVisible: false, 
        headerTintColor: '#E05A29', 
      }}
    >
      <Stack.Screen name="login" options={{ title: 'Connexion' }} />
      <Stack.Screen name="register" options={{ title: 'Inscription' }} />
    </Stack>
  );
}