import React from 'react';
import { View, Text, TextInput, Button, Platform, SafeAreaView, Alert, StyleSheet, Animated, Easing } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { NavBar } from '../components/NavBar';
import { addProduct, lookupProduct, type BuyCheckResult } from '../api/client';
import { BuyCheckResultCard } from '../components/BuyCheckResultCard';

type Status = 'idle' | 'loading' | 'success' | 'error';

export const BuyCheckScreen: React.FC = () => {
  const { token } = useAuth();
  const [barcode, setBarcode] = React.useState('');
  const [result, setResult] = React.useState<BuyCheckResult | null>(null);
  const [status, setStatus] = React.useState<Status>('idle');
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const anim = React.useRef(new Animated.Value(0)).current;

  const startScanAnim = React.useCallback(() => {
    anim.setValue(0);
    Animated.loop(
      Animated.timing(anim, { toValue: 1, duration: 1200, easing: Easing.linear, useNativeDriver: true })
    ).start();
  }, [anim]);

  const stopScanAnim = React.useCallback(() => {
    anim.stopAnimation();
    anim.setValue(0);
  }, [anim]);

  const doLookup = async (code: string) => {
    if (!token) return;
    if (!code) {
      setErrorMessage('Please enter a barcode.');
      setStatus('error');
      return;
    }
    try {
      setStatus('loading');
      setResult(null);
      setErrorMessage(null);
      startScanAnim();
      const res = await lookupProduct(token, code);
      setResult(res);
      setStatus('success');
    } catch (e: any) {
      setErrorMessage(e?.message || 'Unable to check this barcode');
      setStatus('error');
    } finally {
      stopScanAnim();
    }
  };

  const onAddWishlist = async () => {
    if (!token || !result) return;
    try {
      await addProduct(token, { name: result.name, brand: result.brand, isWishlist: true, source: 'wishlist:buycheck' });
      Alert.alert('Added', 'Added to Wishlist');
    } catch (e: any) {
      Alert.alert('Add failed', e?.message || 'Unable to add');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <NavBar />
      <View style={styles.page}>
        <View style={styles.content}>
          <Text style={styles.title}>BuyCheck – Scan before you buy</Text>
          <Text style={styles.subtitle}>Check a product’s recall and safety history in seconds.</Text>

          <View style={styles.card}>
            <Text style={styles.inputLabel}>Barcode</Text>
            <TextInput placeholder="Barcode (UPC)" value={barcode} onChangeText={setBarcode} style={styles.input} editable={status !== 'loading'} />
            <Button title={status === 'loading' ? 'Checking…' : 'Check safety'} onPress={() => doLookup(barcode)} disabled={status === 'loading'} />
            <Text style={styles.helper}>Paste or type the barcode from the product label.</Text>
          </View>

          {status === 'loading' && (
            <View style={styles.loadingWrap}>
              <Text style={styles.loadingText}>Checking recall databases…</Text>
              <View style={styles.scanBar}>
                <Animated.View style={[styles.scanInner, { transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [0, 240] }) }] }]} />
              </View>
            </View>
          )}

          <View style={{ marginTop: 12 }}>
            <BuyCheckResultCard
              status={status === 'loading' ? 'idle' : status}
              data={result}
              errorMessage={errorMessage}
              onAddToWishlist={result ? onAddWishlist : undefined}
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f3f4f6', paddingHorizontal: Platform.select({ web: 24, default: 12 }) as number },
  content: { maxWidth: 800, width: '100%', alignSelf: 'center', paddingVertical: 16, gap: 12 },
  title: { fontSize: 24, fontWeight: '800', color: '#0f172a' },
  subtitle: { color: '#64748b' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2, gap: 8 },
  inputLabel: { fontSize: 12, color: '#64748b' },
  input: { borderWidth: 1, borderColor: '#cbd5e1', padding: 12, borderRadius: 8, backgroundColor: '#fff' },
  helper: { color: '#94a3b8' },
  loadingWrap: { marginTop: 8 },
  loadingText: { color: '#64748b', marginBottom: 4 },
  scanBar: { height: 4, backgroundColor: '#e5e7eb', overflow: 'hidden', borderRadius: 2, width: '100%' },
  scanInner: { width: 120, height: '100%', backgroundColor: '#4DA6FF' },
});

export default BuyCheckScreen;

