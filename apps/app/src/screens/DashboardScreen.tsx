import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, Button, Platform, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../auth/AuthContext';
import { getProducts, type Product, getAlerts } from '../api/client';
import { NavBar } from '../components/NavBar';
import { ReceiptModal } from '../components/ReceiptModal';

export const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { token } = useAuth();
  const [products, setProducts] = React.useState<Product[]>([]);
  const [alertsCount, setAlertsCount] = React.useState(0);
  const [showReceipt, setShowReceipt] = React.useState(false);
  const [showAdd, setShowAdd] = React.useState(false); // TODO: wire side drawer for manual add

  const fetchAll = React.useCallback(async () => {
    if (!token) return;
    try {
      const [prods, alerts] = await Promise.all([getProducts(token), getAlerts(token)]);
      setProducts(prods);
      setAlertsCount(alerts?.length || 0);
    } catch {}
  }, [token]);

  React.useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const recalled = products.filter((p) => p.isRecalled).length;
  const safetyScore = Math.max(0, Math.min(100, 100 - recalled * 10));
  const total = products.length;
  const maintenance = 0; // TODO: replace with API once available

  // Score color helper
  const getRingColor = (score: number) => (score >= 80 ? '#00D18A' : score >= 50 ? '#F59E0B' : '#FF4C4C');
  // Count-up animation for safety score
  const [displayScore, setDisplayScore] = React.useState(0);
  React.useEffect(() => {
    // Animates the score value from 0 to the current safetyScore over ~700ms
    let raf: number;
    const start = (globalThis.performance ? performance.now() : Date.now());
    const duration = 750;
    const from = 0;
    const to = safetyScore;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // easeInOutQuad
      setDisplayScore(Math.round(from + (to - from) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [safetyScore]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <NavBar />
      <View style={styles.page}>
        <View style={styles.content}>
          {/* Hero snapshot */}
          <View style={styles.heroCard}>
            {/* Progress ring with conic gradient on web and color fallback on native */}
            <View
              style={[
                styles.scoreRing,
                Platform.select({
                  web: {
                    backgroundImage: `conic-gradient(${getRingColor(safetyScore)} ${safetyScore * 3.6}deg, #e5e7eb 0deg)`,
                  },
                  default: { borderColor: getRingColor(safetyScore) },
                }) as any,
              ]}
            >
              <View style={styles.scoreInner}>
                <Text style={styles.scoreText}>{displayScore}</Text>
                <Text style={styles.scoreSub}>Safety</Text>
              </View>
            </View>
            <View style={styles.stats}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Total items</Text>
                <Text style={styles.statValue}>{total}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Active recalls</Text>
                <Text style={[styles.statValue, { color: recalled > 0 ? '#FF4C4C' : '#64748b' }]}>{recalled}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Upcoming maintenance</Text>
                <Text style={[styles.statValue, { color: maintenance > 0 ? '#F59E0B' : '#64748b' }]}>{maintenance}</Text>
              </View>
            </View>
          </View>

          {/* Alerts strip */}
          <View style={[styles.noticeCard, recalled > 0 ? styles.noticeDanger : styles.noticeSafe]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ fontSize: 16 }}>{recalled > 0 ? '⚠' : '✅'}</Text>
              <Text style={[styles.noticeText, { color: recalled > 0 ? '#991b1b' : '#065f46' }]}>
                {recalled > 0 ? `${recalled} recalled ${recalled === 1 ? 'item' : 'items'} need attention` : 'Good news — no recalls affecting your items right now.'}
              </Text>
            </View>
            {recalled > 0 ? (
              <Button title="View in Vault" onPress={() => navigation.navigate('Products')} />
            ) : null}
          </View>

          {/* Quick actions */}
          <View style={styles.quickRow}>
            <Pressable
              onPress={() => setShowReceipt(true)}
              style={({ pressed }) => [styles.quickCard, pressed && styles.cardHover]}
              {...(Platform.OS === 'web' ? { style: [styles.quickCard, styles.quickHover] } : {})}
            >
              <Text style={styles.quickIcon}>🧾</Text>
              <Text style={styles.quickTitle}>Upload Receipt</Text>
              <Text style={styles.quickBody}>Scan a receipt to auto-add products</Text>
              <Button title="Open" onPress={() => setShowReceipt(true)} />
            </Pressable>
            <Pressable
              onPress={() => setShowAdd(true)}
              style={({ pressed }) => [styles.quickCard, pressed && styles.cardHover]}
              {...(Platform.OS === 'web' ? { style: [styles.quickCard, styles.quickHover] } : {})}
            >
              <Text style={styles.quickIcon}>➕</Text>
              <Text style={styles.quickTitle}>Add Product Manually</Text>
              <Text style={styles.quickBody}>Enter details in a quick form</Text>
              <Button title="Open" onPress={() => setShowAdd(true)} />
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate('BuyCheck')}
              style={({ pressed }) => [styles.quickCard, pressed && styles.cardHover]}
              {...(Platform.OS === 'web' ? { style: [styles.quickCard, styles.quickHover] } : {})}
            >
              <Text style={styles.quickIcon}>🔎</Text>
              <Text style={styles.quickTitle}>Open BuyCheck</Text>
              <Text style={styles.quickBody}>Check safety before you buy</Text>
              <Button title="Go" onPress={() => navigation.navigate('BuyCheck')} />
            </Pressable>
          </View>

          {/* Recent activity - placeholder */}
          <View style={styles.card}> 
            <Text style={styles.sectionTitle}>Recent activity</Text>
            <Text style={{ color: '#64748b' }}>TODO: Replace with real activity feed when available.</Text>
            <View style={{ marginTop: 8, gap: 6 }}>
              <Text>• Vault updated — {total} items tracked (placeholder)</Text>
              <Text>• Alerts — {alertsCount} total alerts (placeholder)</Text>
              <Text>• Maintenance — {0} upcoming (placeholder)</Text>
            </View>
          </View>
        </View>
      </View>

      <ReceiptModal visible={showReceipt} onClose={() => setShowReceipt(false)} />
      {/* TODO: side drawer for manual add */}
      {showAdd && (
        <View style={styles.drawerBackdrop}>
          <View style={styles.drawerPanel}>
            <Text style={styles.sectionTitle}>Add Product</Text>
            <Text style={{ color: '#64748b', marginBottom: 12 }}>Coming soon: quick manual add in a drawer</Text>
            <Button title="Close" onPress={() => setShowAdd(false)} />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f3f4f6', paddingHorizontal: Platform.select({ web: 24, default: 12 }) as number },
  content: { maxWidth: 1200, width: '100%', alignSelf: 'center', paddingVertical: 16, gap: 16 },
  heroCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 16, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  scoreRing: {
    width: 140, height: 140, borderRadius: 70, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#e5e7eb',
  },
  scoreInner: {
    width: 110, height: 110, borderRadius: 55, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
  },
  scoreText: { fontSize: 36, fontWeight: '800', color: '#0f172a' },
  scoreSub: { color: '#64748b', marginTop: 2 },
  stats: { flexDirection: 'row', gap: 24, flexWrap: 'wrap' },
  statItem: { minWidth: 160 },
  statLabel: { color: '#64748b' },
  statValue: { fontSize: 22, fontWeight: '800' },
  noticeCard: { padding: 12, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  noticeDanger: { backgroundColor: '#fee2e2', borderColor: '#fecaca', borderWidth: 1 },
  noticeSafe: { backgroundColor: '#ecfeff', borderColor: '#bae6fd', borderWidth: 1 },
  noticeText: { fontWeight: '600', color: '#0f172a' },
  quickRow: { flexDirection: 'row', gap: 16, flexWrap: 'wrap' },
  quickCard: { backgroundColor: '#fff', borderRadius: 10, padding: 16, width: Platform.OS === 'web' ? 360 : '100%', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2, gap: 6 },
  quickHover: { cursor: 'pointer', transition: 'transform 120ms ease, box-shadow 120ms ease' },
  cardHover: { transform: [{ translateY: -2 }], shadowOpacity: 0.12, shadowRadius: 10, elevation: 3 },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 16, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  quickIcon: { fontSize: 24 },
  quickTitle: { fontSize: 16, fontWeight: '700' },
  quickBody: { color: '#64748b', marginBottom: 8 },
  drawerBackdrop: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  drawerPanel: { position: 'absolute', right: 0, top: 0, bottom: 0, width: Platform.OS === 'web' ? 380 : '100%', backgroundColor: '#fff', padding: 16, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: -2, height: 0 }, elevation: 3 },
});

export default DashboardScreen;
