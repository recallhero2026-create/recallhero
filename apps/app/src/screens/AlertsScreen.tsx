import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, Alert } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { getAlerts, AlertItem } from '../api/client';
import { NavBar } from '../components/NavBar';

export const AlertsScreen: React.FC = () => {
  const { token } = useAuth();
  const [items, setItems] = React.useState<AlertItem[]>([]);
  const [loading, setLoading] = React.useState(false);

  const fetchAlerts = React.useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      const data = await getAlerts(token);
      setItems(data);
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to load alerts');
    } finally {
      setLoading(false);
    }
  }, [token]);

  React.useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <NavBar />
      <View style={styles.container}>
        {items.length === 0 && !loading ? (
          <Text>Good news – no recalls affecting your items right now.</Text>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(it) => it.productId}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.title}>{item.normalizedName || item.name}</Text>
                <Text style={styles.meta}>
                  {item.category || 'Uncategorized'} · Severity: 
                  <Text style={item.severity === 'HIGH' ? styles.high : item.severity === 'LOW' ? styles.low : styles.medium}>
                    {` ${item.severity}`}
                  </Text>
                </Text>
                {item.recallInfo ? (
                  <>
                    {item.recallInfo.title ? <Text>{item.recallInfo.title}</Text> : null}
                    {item.recallInfo.recallDate ? (
                      <Text>Recall Date: {new Date(item.recallInfo.recallDate).toLocaleDateString()}</Text>
                    ) : null}
                    {item.recallInfo.url ? (
                      <Text style={styles.link} onPress={() => window.open(item.recallInfo!.url!, '_blank')}>More info</Text>
                    ) : null}
                  </>
                ) : (
                  <Text>Recall info not available</Text>
                )}
              </View>
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 8 },
  card: { borderWidth: 1, borderColor: '#ddd', borderRadius: 6, padding: 12, marginBottom: 8 },
  title: { fontSize: 16, fontWeight: '600' },
  link: { color: '#0366d6', marginTop: 6 },
  meta: { color: '#555', marginVertical: 4 },
  high: { color: '#c00', fontWeight: '700' },
  medium: { color: '#a60' },
  low: { color: '#0a0' },
});
