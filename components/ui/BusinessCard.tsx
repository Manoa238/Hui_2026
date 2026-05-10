import { View, Text, StyleSheet } from 'react-native';

interface BusinessProps {
  nom: string;
  activite: string;
  prediction: string;
}

export const BusinessCard = ({ nom, activite, prediction }: BusinessProps) => {
  return (
    <View style={styles.card}>
      <Text style={styles.name}>{nom}</Text>
      <Text style={styles.sector}>{activite}</Text>
      <View style={styles.aiBadge}>
        <Text style={styles.aiText}>IA Croissance: {prediction}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { padding: 15, backgroundColor: '#f9f9f9', borderRadius: 10, marginVertical: 8, borderWidth: 1, borderColor: '#eee' },
  name: { fontSize: 18, fontWeight: 'bold' },
  sector: { color: '#888', marginBottom: 10 },
  aiBadge: { backgroundColor: '#E3F2FD', padding: 5, borderRadius: 5, alignSelf: 'flex-start' },
  aiText: { color: '#1976D2', fontSize: 12, fontWeight: '600' }
});