import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '../auth/AuthContext';
import { getAlerts, type AlertItem } from '../api/client';
import { AlertsPopover } from './AlertsPopover';

export const NavBar: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { logout, token } = useAuth();
  const [showAlerts, setShowAlerts] = React.useState(false);
  const [recentAlerts, setRecentAlerts] = React.useState<AlertItem[]>([]);
  const bellRef = React.useRef<View | null>(null);
  const popoverRef = React.useRef<View | null>(null);

  React.useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (!token) return;
        const list = await getAlerts(token);
        if (mounted) setRecentAlerts(list.slice(0, 5));
      } catch {}
    })();
    return () => {
      mounted = false;
    };
  }, [token]);

  // Close alerts popover when clicking outside (web only)
  React.useEffect(() => {
    if (Platform.OS !== 'web' || !showAlerts) return;
    const handler = (e: any) => {
      const target = e.target as Node | null;
      const bellNode: any = (bellRef.current as any);
      const popNode: any = (popoverRef.current as any);
      const contains = (n: any) => n && n.contains && n.contains(target);
      if (contains(popNode) || contains(bellNode)) return;
      setShowAlerts(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showAlerts]);

  const handleLogout = async () => {
    await logout();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  const items: Array<{ key: string; label: string; route: string }> = [
    { key: 'dashboard', label: 'Dashboard', route: 'Dashboard' },
    { key: 'products', label: 'Vault', route: 'Products' },
    { key: 'buycheck', label: 'BuyCheck', route: 'BuyCheck' },
    { key: 'wishlist', label: 'Wishlist', route: 'Wishlist' },
    { key: 'settings', label: 'Settings', route: 'Settings' },
  ];

  const current = route?.name;

  return (
    <View style={styles.container}>
      <Text style={styles.brand}>RecallHero</Text>
      <View style={styles.links}>
        {items.map((item) => {
          const isActive = current === item.route;
          return (
            <Pressable
              key={item.key}
              onPress={() => navigation.navigate(item.route as any)}
              style={({ pressed }) => [
                styles.linkPressable,
                pressed && styles.linkPressed,
                isActive && styles.linkActive,
              ]}
            >
              <Text style={[styles.linkText, isActive && styles.linkTextActive]}
                // pointer cursor on web
                {...(Platform.OS === 'web' ? { style: [styles.linkText, isActive && styles.linkTextActive, { cursor: 'pointer' }] } : {})}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
        {/* Alerts bell */}
        <Pressable
          onPress={() => setShowAlerts((s) => !s)}
          style={({ pressed }) => [styles.bellBtn, pressed && styles.linkPressed]}
          {...(Platform.OS === 'web' ? { style: [styles.bellBtn, { cursor: 'pointer' }] } : {})}
          ref={bellRef as any}
        >
          <Text style={styles.bellText}>🔔</Text>
        </Pressable>
        <Pressable onPress={handleLogout} style={styles.logoutBtn} {...(Platform.OS === 'web' ? { style: [styles.logoutBtn, { cursor: 'pointer' }] } : {})}>
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </View>
      {showAlerts && (
        <View style={styles.alertsPopover} ref={popoverRef as any}>
          <AlertsPopover alerts={recentAlerts} onViewAll={() => { setShowAlerts(false); navigation.navigate('Alerts'); }} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
  },
  brand: { fontSize: 18, fontWeight: '600' },
  links: { flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap' },
  linkPressable: { paddingVertical: 6, paddingHorizontal: 8, borderRadius: 4 },
  linkPressed: { backgroundColor: '#f1f5f9' },
  linkActive: { backgroundColor: '#e6f0ff' },
  linkText: { marginHorizontal: 0, color: '#0366d6', fontWeight: '500' },
  linkTextActive: { color: '#0049b7', fontWeight: '700', textDecorationLine: 'underline' },
  bellBtn: { paddingHorizontal: 8, paddingVertical: 6, borderRadius: 4 },
  bellText: { fontSize: 18 },
  logoutBtn: { marginLeft: 8, paddingHorizontal: 8, paddingVertical: 4, backgroundColor: '#eee', borderRadius: 4 },
  logoutText: { color: '#333' },
  alertsPopover: {
    position: 'absolute',
    right: 12,
    top: 52,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    width: 300,
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 3,
    borderWidth: 1, borderColor: '#e5e7eb'
  },
  popoverTitle: { fontWeight: '700', marginBottom: 8, color: '#0f172a' },
});


