import React from 'react';
import { View, Text, TextInput, Button, Platform, SafeAreaView, Alert } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { NavBar } from '../components/NavBar';
import { addProduct, lookupProduct, BuyCheckResult } from '../api/client';
import { BuyCheckResultView } from '../components/BuyCheckResult';

export const BuyCheckScreen: React.FC = () => {
  const { token } = useAuth();
  const [barcode, setBarcode] = React.useState('');
  const [result, setResult] = React.useState<BuyCheckResult | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [permission, setPermission] = React.useState<'unknown' | 'granted' | 'denied'>('unknown');

  // Native-only scanner wires in via dynamic import to avoid web issues
  const [scanning, setScanning] = React.useState(false);
  const barcodeRef = React.useRef<any>(null);

  React.useEffect(() => {
    if (Platform.OS !== 'web') {
      (async () => {
        try {
          const { BarCodeScanner } = await import('expo-barcode-scanner');
          const { status } = await BarCodeScanner.requestPermissionsAsync();
          setPermission(status === 'granted' ? 'granted' : 'denied');
        } catch {
          setPermission('denied');
        }
      })();
    }
  }, []);

  const doLookup = async (code: string) => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await lookupProduct(token, code);
      setResult(res);
    } catch (e: any) {
      Alert.alert('Lookup failed', e?.message || 'Unable to lookup product');
    } finally {
      setLoading(false);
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

  const onScanAgain = () => {
    setResult(null);
    setScanning(false);
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <NavBar />
      <View style={{ padding: 16, flex: 1 }}>
        <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 8 }}>BuyCheck</Text>
        {Platform.OS !== 'web' ? (
          result ? (
            <BuyCheckResultView result={result} onAddWishlist={onAddWishlist} onBack={() => setResult(null)} onScanAgain={onScanAgain} />
          ) : permission !== 'granted' ? (
            <Text>Camera permission required to scan barcodes.</Text>
          ) : (
            <>
              <Text>Point the camera at a barcode to scan.</Text>
              {/* Scanner is only available on native; imported dynamically */}
            </>
          )
        ) : (
          result ? (
            <BuyCheckResultView result={result} onAddWishlist={onAddWishlist} onBack={() => setResult(null)} />
          ) : (
            <>
              <TextInput placeholder="Barcode (UPC)" value={barcode} onChangeText={setBarcode} style={{ borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 6, width: '100%', marginBottom: 8 }} />
              <Button title={loading ? 'Checking…' : 'Check Safety'} onPress={() => doLookup(barcode)} disabled={loading || !barcode} />
              <Text style={{ marginTop: 8, color: '#666' }}>Barcode lookup is required in this version.</Text>
            </>
          )
        )}
      </View>
    </SafeAreaView>
  );
};

export default BuyCheckScreen;

