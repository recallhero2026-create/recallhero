import React from 'react';
import { View, Text, Button, SafeAreaView, StyleSheet, Alert, Platform } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { getWishlist, markPurchased, type Product } from '../api/client';
import { NavBar } from '../components/NavBar';

export const WishlistScreen: React.FC = () => {
  const { token } = useAuth();
  const [items, setItems] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(false);

  const fetchWishlist = React.useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      const data = await getWishlist(token);
      setItems(data);
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  }, [token]);

  React.useEffect(() => { fetchWishlist(); }, [fetchWishlist]);

  const onMarkPurchased = async (id: string) => {
    if (!token) return;
    try {
      await markPurchased(token, id);
      setItems((prev) => prev.filter((p) => p._id !== id));
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to mark as purchased');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <NavBar />
      <View style={{ flex: 1, backgroundColor: '#f3f4f6', paddingHorizontal: Platform.select({ web: 24, default: 12 }) as number }}>
        <View style={{ maxWidth: 1200, alignSelf: 'center', width: '100%', paddingVertical: 16 }}>
          <Text style={styles.title}>Wishlist</Text>
          {items.length === 0 && !loading ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>Your wishlist is empty</Text>
              <Text style={styles.emptySub}>Use BuyCheck to scan products in-store and add safe options here.</Text>
            </View>
          ) : (
            <View style={{ backgroundColor: '#fff', borderRadius: 10, padding: 12, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -8 }}>
                {items.map((item) => (
                  <View key={item._id} style={{ width: Platform.OS === 'web' ? '33.33%' : '100%', padding: 8 }}>
                    <View style={styles.card}>
                      <Text style={styles.name}>{item.normalizedName || item.name}</Text>
                      <Text style={styles.meta}>{[item.brand, item.category].filter(Boolean).join(' · ')}</Text>
                      {item.isRecalled ? <Text style={styles.recalled}>RECALLED</Text> : null}
                      <View style={{ marginTop: 8, alignSelf: 'flex-start' }}>
                        <Button title="Mark as purchased" onPress={() => onMarkPurchased(item._id)} />
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '700', marginBottom: 12, color: '#0f172a' },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#eef2f7' },
  name: { fontWeight: '700', fontSize: 16, color: '#0f172a' },
  meta: { color: '#64748b' },
  recalled: { color: '#dc2626', fontWeight: '700', marginTop: 4 },
  emptyCard: { backgroundColor: '#fff', borderRadius: 10, padding: 24, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  emptySub: { color: '#64748b', textAlign: 'center', marginTop: 6 },
});

export default WishlistScreen;

