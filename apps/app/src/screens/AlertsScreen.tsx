import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, Alert as RNAlert, Platform, Pressable } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { getAlerts, type AlertItem } from '../api/client';
import { NavBar } from '../components/NavBar';
import { AlertItem as AlertRow, getAlertType } from '../components/AlertItem';

export const AlertsScreen: React.FC = () => {
  const { token } = useAuth();
  const [items, setItems] = React.useState<AlertItem[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [filter, setFilter] = React.useState<'all' | 'recall' | 'suggestion' | 'info'>('all');

  const fetchAlerts = React.useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      const data = await getAlerts(token);
      setItems(data);
    } catch (e: any) {
      RNAlert.alert('Error', e?.message || 'Failed to load alerts');
    } finally {
      setLoading(false);
    }
  }, [token]);

  React.useEffect(() => { fetchAlerts(); }, [fetchAlerts]);

  const filtered = items.filter((a) => filter === 'all' ? true : getAlertType(a) === filter);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <NavBar />
      <View style={{ flex: 1, backgroundColor: '#f3f4f6', paddingHorizontal: Platform.select({ web: 24, default: 12 }) as number }}>
        <View style={{ maxWidth: 900, alignSelf: 'center', width: '100%', paddingVertical: 16 }}>
          <Text style={{ fontSize: 24, fontWeight: '700', color: '#0f172a' }}>Alerts</Text>
          <Text style={{ color: '#64748b', marginBottom: 12 }}>Recalls and safety notifications for your products.</Text>

          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {(['all','recall','suggestion','info'] as const).map((key) => (
              <Pressable key={key} onPress={() => setFilter(key)} style={[styles.pill, filter === key ? styles.pillActive : styles.pillInactive]} {...(Platform.OS === 'web' ? { style: [styles.pill, filter === key ? styles.pillActive : styles.pillInactive, { cursor: 'pointer' }] } : {})}>
                <Text style={filter === key ? styles.pillTextActive : styles.pillText}>{key === 'all' ? 'All' : key[0].toUpperCase() + key.slice(1)}</Text>
              </Pressable>
            ))}
          </View>

          {filtered.length === 0 && !loading ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No alerts right now</Text>
              <Text style={{ color: '#64748b', marginTop: 4, textAlign: 'center' }}>We’ll notify you here if any of your products are affected by a recall or need attention.</Text>
            </View>
          ) : (
            <View style={styles.timeline}>
              <View style={styles.vline} />
              {filtered.map((item, idx) => (
                <AlertRow key={(item.productId || '') + idx} alert={item} />
              ))}
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  timeline: { position: 'relative' },
  vline: { position: 'absolute', left: 4, top: 0, bottom: 0, width: 2, backgroundColor: '#e5e7eb' },
  emptyCard: { backgroundColor: '#fff', borderRadius: 10, padding: 16, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  emptyText: { color: '#0f172a', fontWeight: '600' },
  pill: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999 },
  pillActive: { backgroundColor: '#4DA6FF' },
  pillInactive: { backgroundColor: '#e5e7eb' },
  pillText: { color: '#0f172a', fontWeight: '600' },
  pillTextActive: { color: '#fff', fontWeight: '700' },
});

export default AlertsScreen;

