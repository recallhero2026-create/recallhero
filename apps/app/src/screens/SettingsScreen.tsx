import React from 'react';
import { View, Text, Switch, SafeAreaView, Alert, Platform, StyleSheet } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { NavBar } from '../components/NavBar';
import { getMe, updatePreferences } from '../api/client';

export const SettingsScreen: React.FC = () => {
  const { token } = useAuth();
  const [recalls, setRecalls] = React.useState(true);
  const [maintenance, setMaintenance] = React.useState(true);
  const [suggestions, setSuggestions] = React.useState(true);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      if (!token) return;
      try {
        const me = await getMe(token);
        setRecalls(me.notificationPreferences?.recalls !== false);
        setMaintenance(me.notificationPreferences?.maintenance !== false);
        setSuggestions(me.notificationPreferences?.suggestions !== false);
      } catch {}
    })();
  }, [token]);

  const save = async (next: { recalls?: boolean; maintenance?: boolean; suggestions?: boolean }) => {
    if (!token) return;
    try {
      setLoading(true);
      await updatePreferences(token, next);
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <NavBar />
      <View style={{ flex: 1, backgroundColor: '#f3f4f6', paddingHorizontal: Platform.select({ web: 24, default: 12 }) as number }}>
        <View style={{ maxWidth: 800, width: '100%', alignSelf: 'center', paddingVertical: 16 }}>
          <Text style={{ fontSize: 24, fontWeight: '700', marginBottom: 12, color: '#0f172a' }}>Settings</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.colL}>
                <Text style={styles.label}>Recall alerts</Text>
                <Text style={styles.desc}>Get notified when an item you own is recalled.</Text>
              </View>
              <Switch value={recalls} onValueChange={(v) => { setRecalls(v); void save({ recalls: v }); }} disabled={loading} />
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <View style={styles.colL}>
                <Text style={styles.label}>Maintenance reminders</Text>
                <Text style={styles.desc}>Stay on top of home maintenance schedules.</Text>
              </View>
              <Switch value={maintenance} onValueChange={(v) => { setMaintenance(v); void save({ maintenance: v }); }} disabled={loading} />
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <View style={styles.colL}>
                <Text style={styles.label}>Suggestion notifications</Text>
                <Text style={styles.desc}>Helpful tips and safer alternatives.</Text>
              </View>
              <Switch value={suggestions} onValueChange={(v) => { setSuggestions(v); void save({ suggestions: v }); }} disabled={loading} />
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default SettingsScreen;

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  colL: { flex: 1, paddingRight: 12 },
  label: { fontWeight: '700', color: '#0f172a' },
  desc: { color: '#64748b' },
  divider: { height: 1, backgroundColor: '#f1f5f9', marginVertical: 4 },
});
