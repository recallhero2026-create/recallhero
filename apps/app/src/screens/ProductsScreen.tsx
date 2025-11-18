import React from 'react';
import { View, Text, Button, StyleSheet, TextInput, SafeAreaView, Alert, Platform, Pressable } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { addProduct, getProducts, type Product } from '../api/client';
import { NavBar } from '../components/NavBar';
import { ReceiptModal } from '../components/ReceiptModal';
import { ProductCard } from '../components/ProductCard';
import { getProductStatus, type ProductStatus } from '../utils/status';

type StatusFilter = 'all' | ProductStatus; // 'all' | 'safe' | 'recalled' | 'needs'

export const ProductsScreen: React.FC = () => {
  const { token } = useAuth();
  const [items, setItems] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [name, setName] = React.useState('');
  const [brand, setBrand] = React.useState('');
  const [purchaseDate, setPurchaseDate] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('all');
  const [filterCategory, setFilterCategory] = React.useState<string>('All');
  const [sortBy, setSortBy] = React.useState<'date' | 'confidence'>('date');
  const [showAdd, setShowAdd] = React.useState(false);
  const [showReceipt, setShowReceipt] = React.useState(false);

  const fetchProducts = React.useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      const data = await getProducts(token);
      setItems(data);
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [token]);

  React.useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const onAdd = async () => {
    if (!token) return;
    if (!name || !purchaseDate) {
      Alert.alert('Validation', 'Please enter name and purchase date (YYYY-MM-DD).');
      return;
    }
    try {
      setLoading(true);
      const created = await addProduct(token, { name, brand: brand || undefined, purchaseDate });
      setItems((prev) => [created, ...prev]);
      setName(''); setBrand(''); setPurchaseDate('');
      setShowAdd(false);
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  // Summary counts using the same status logic as cards
  const counts = React.useMemo(() => {
    let safe = 0, recalled = 0, needs = 0;
    for (const p of items) {
      const s = getProductStatus(p);
      if (s === 'safe') safe++; else if (s === 'recalled') recalled++; else needs++;
    }
    return { total: items.length, safe, recalled, needs };
  }, [items]);

  const filteredSorted: Product[] = React.useMemo(() => {
    const filtered = items
      .filter((p) => statusFilter === 'all' ? true : getProductStatus(p) === statusFilter)
      .filter((p) => (filterCategory === 'All' ? true : p.category === filterCategory));
    return filtered.sort((a, b) => {
      if (sortBy === 'confidence') {
        const ac = a.confidenceScore ?? 0; const bc = b.confidenceScore ?? 0; return bc - ac;
      } else {
        const ad = a.purchaseDate ? new Date(a.purchaseDate).getTime() : 0;
        const bd = b.purchaseDate ? new Date(b.purchaseDate).getTime() : 0;
        return bd - ad;
      }
    });
  }, [items, statusFilter, filterCategory, sortBy]);

  const Pill: React.FC<{ label: string; value: StatusFilter }> = ({ label, value }) => {
    const active = statusFilter === value;
    return (
      <Pressable
        onPress={() => setStatusFilter(value)}
        style={({ pressed }) => [
          styles.pill,
          active ? styles.pillActive : styles.pillInactive,
          pressed && styles.pillPressed,
        ]}
        {...(Platform.OS === 'web' ? { style: [styles.pill, active ? styles.pillActive : styles.pillInactive, { cursor: 'pointer' }] } : {})}
      >
        <Text style={active ? styles.pillTextActive : styles.pillText}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <NavBar />
      <View style={styles.page}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.headerBar}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Vault</Text>
              <Text style={styles.subtitle}>Your tracked products with live recall monitoring.</Text>
            </View>
            <View style={[styles.actionsRow, { gap: 8, flexDirection: 'row' }]}>
              <Button title={loading ? 'Refreshing...' : 'Refresh'} onPress={fetchProducts} disabled={loading} />
              <Button title="Upload receipt" onPress={() => setShowReceipt(true)} />
              <Button title="Add product" onPress={() => setShowAdd(true)} />
            </View>
          </View>

          {/* Summary strip */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryItem}><Text style={styles.summaryLabel}>Total</Text><Text style={styles.summaryValue}>{counts.total}</Text></View>
            <View style={styles.summaryItem}><Text style={styles.summaryLabel}>Safe</Text><Text style={[styles.summaryValue, { color: '#00D18A' }]}>{counts.safe}</Text></View>
            <View style={styles.summaryItem}><Text style={styles.summaryLabel}>Recalled</Text><Text style={[styles.summaryValue, { color: '#FF4C4C' }]}>{counts.recalled}</Text></View>
            <View style={styles.summaryItem}><Text style={styles.summaryLabel}>Needs attention</Text><Text style={[styles.summaryValue, { color: '#F59E0B' }]}>{counts.needs}</Text></View>
          </View>

          {/* Filters */}
          <View style={styles.filtersCard}>
            <View style={[styles.filterItem, { flexDirection: 'row', gap: 8, flexWrap: 'wrap' }]}>
              <Text style={styles.filterLabel}>Status</Text>
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                <Pill label="All" value="all" />
                <Pill label="Safe" value="safe" />
                <Pill label="Recalled" value="recalled" />
                <Pill label="Needs attention" value="needs" />
              </View>
            </View>
            <View style={styles.filterItem}>
              <Text style={styles.filterLabel}>Category</Text>
              {/* eslint-disable-next-line react/no-unknown-property */}
              <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} style={{ padding: 8, borderRadius: 6 }}>
                {['All','Groceries','Baby & Kids','Electronics','Appliance','Pets','Household'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </View>
            <View style={styles.filterItem}>
              <Text style={styles.filterLabel}>Sort by</Text>
              {/* eslint-disable-next-line react/no-unknown-property */}
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} style={{ padding: 8, borderRadius: 6 }}>
                <option value="date">Newest purchase</option>
                <option value="confidence">Highest confidence</option>
              </select>
            </View>
          </View>

          {/* Grid */}
          <View style={styles.card}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -8 }}>
              {filteredSorted.map((p) => (
                <View key={p._id} style={styles.gridItem}>
                  <ProductCard product={p} />
                </View>
              ))}
              {filteredSorted.length === 0 && (
                <View style={[styles.emptyState, { width: '100%' }]}>
                  <Text style={styles.emptyEmoji}>🏠</Text>
                  <Text style={styles.emptyTitle}>Let’s protect your home</Text>
                  <Text style={styles.emptyBody}>Upload a receipt or add a product to start tracking recalls automatically.</Text>
                  <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <Button title="Upload a receipt" onPress={() => setShowReceipt(true)} />
                    <Pressable onPress={() => setShowAdd(true)} {...(Platform.OS === 'web' ? { style: [{ paddingVertical: 10, paddingHorizontal: 8, cursor: 'pointer' }] } : { style: { paddingVertical: 10, paddingHorizontal: 8 } })}>
                      <Text style={{ color: '#0366d6', fontWeight: '600' }}>Add a product manually</Text>
                    </Pressable>
                  </View>
                </View>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* Add Product Drawer */}
      {showAdd && (
        <View style={styles.drawerBackdrop}>
          <View style={styles.drawerPanel}>
            <Text style={styles.cardTitle}>Add Product</Text>
            <View style={{ gap: 8 }}>
              <Text style={styles.inputLabel}>Product Name</Text>
              <TextInput style={styles.input} placeholder="Product Name" value={name} onChangeText={setName} />
              <Text style={styles.inputLabel}>Brand (optional)</Text>
              <TextInput style={styles.input} placeholder="Brand (optional)" value={brand} onChangeText={setBrand} />
              <Text style={styles.inputLabel}>Purchase Date (YYYY-MM-DD)</Text>
              <TextInput style={styles.input} placeholder="YYYY-MM-DD" value={purchaseDate} onChangeText={setPurchaseDate} />
            </View>
            <View style={{ marginTop: 8, flexDirection: 'row', gap: 8 }}>
              <Button title={loading ? 'Adding...' : 'Add'} onPress={onAdd} disabled={loading} />
              <Button title="Cancel" onPress={() => setShowAdd(false)} />
            </View>
          </View>
        </View>
      )}

      <ReceiptModal visible={showReceipt} onClose={() => setShowReceipt(false)} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f3f4f6', paddingHorizontal: (Platform.OS === 'web' ? 24 : 12) },
  content: { maxWidth: 1200, width: '100%', alignSelf: 'center', paddingVertical: 16, gap: 16 },
  headerBar: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap' },
  title: { fontSize: 24, fontWeight: '700', color: '#0f172a' },
  subtitle: { color: '#475569', marginTop: 4 },
  actionsRow: { paddingVertical: 4, alignItems: 'flex-start' },

  summaryCard: {
    backgroundColor: '#fff', borderRadius: 8, padding: 12,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2,
    flexDirection: 'row', gap: 16, flexWrap: 'wrap',
  },
  summaryItem: { padding: 8, backgroundColor: '#f8fafc', borderRadius: 8, minWidth: 140 },
  summaryLabel: { fontSize: 12, color: '#64748b' },
  summaryValue: { fontSize: 18, fontWeight: '800', color: '#0f172a' },

  filtersCard: {
    flexDirection: 'row', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end',
    backgroundColor: '#ffffff', borderRadius: 8, padding: 12,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  filterItem: { minWidth: 200, gap: 6 },
  filterLabel: { fontSize: 12, color: '#64748b' },

  pill: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999 },
  pillActive: { backgroundColor: '#4DA6FF' },
  pillInactive: { backgroundColor: '#e5e7eb' },
  pillPressed: { opacity: 0.9 },
  pillText: { color: '#0f172a', fontWeight: '600' },
  pillTextActive: { color: '#fff', fontWeight: '700' },

  card: {
    backgroundColor: '#ffffff', borderRadius: 8, padding: 12,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2,
    gap: 8,
  },

  gridItem: { width: Platform.OS === 'web' ? '25%' : '100%', padding: 8 },

  emptyState: { alignItems: 'center', paddingVertical: 24, gap: 8 },
  emptyEmoji: { fontSize: 40 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  emptyBody: { color: '#475569', textAlign: 'center', maxWidth: 520 },

  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 6, color: '#0f172a' },
  inputLabel: { fontSize: 12, color: '#64748b' },
  input: { borderWidth: 1, borderColor: '#cbd5e1', padding: 10, borderRadius: 8, backgroundColor: '#fff' },

  drawerBackdrop: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.35)' },
  drawerPanel: { position: 'absolute', right: 0, top: 0, bottom: 0, width: Platform.OS === 'web' ? 380 : '100%', backgroundColor: '#fff', padding: 16, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: -2, height: 0 }, elevation: 3 },
});

export default ProductsScreen;

