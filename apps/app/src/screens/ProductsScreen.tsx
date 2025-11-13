import React from 'react';
import { View, Text, Button, FlatList, StyleSheet, TextInput, SafeAreaView, Alert } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { addProduct, getProducts, Product } from '../api/client';
import { NavBar } from '../components/NavBar';

export const ProductsScreen: React.FC = () => {
  const { token } = useAuth();
  const [items, setItems] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [name, setName] = React.useState('');
  const [brand, setBrand] = React.useState('');
  const [purchaseDate, setPurchaseDate] = React.useState('');
  const [filterRecall, setFilterRecall] = React.useState<'all' | 'recalled' | 'ok'>('all');
  const [filterCategory, setFilterCategory] = React.useState<string>('All');
  const [sortBy, setSortBy] = React.useState<'date' | 'confidence'>('date');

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

  React.useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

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
      setName('');
      setBrand('');
      setPurchaseDate('');
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: Product }) => (
    <View style={styles.row}>
      <Text style={[styles.cell, { flex: 2 }]}>{item.normalizedName || item.name}</Text>
      <Text style={styles.cell}>{item.brand || '-'}</Text>
      <Text style={styles.cell}>{item.category || '-'}</Text>
      <Text style={styles.cell}>{item.purchaseDate ? new Date(item.purchaseDate).toLocaleDateString() : '-'}</Text>
      <Text style={[styles.cell, item.isRecalled ? styles.recalled : styles.ok]}>
        {item.isRecalled ? 'Recalled' : 'OK'}
      </Text>
      <Text style={styles.cellSmall}>Conf: {typeof item.confidenceScore === 'number' ? Math.round(item.confidenceScore * 100) : 0}%</Text>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <NavBar />
      <View style={styles.container}>
        <View style={styles.actionsRow}>
          <Button title={loading ? 'Refreshing…' : 'Refresh'} onPress={fetchProducts} disabled={loading} />
        </View>
        {/* Filters and sorting (web-friendly) */}
        <View style={styles.filtersRow}>
          <select value={filterRecall} onChange={(e) => setFilterRecall(e.target.value as any)}>
            <option value="all">All</option>
            <option value="recalled">Only Recalled</option>
            <option value="ok">Only Non-Recalled</option>
          </select>
          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
            {['All','Groceries','Baby & Kids','Electronics','Appliance','Pets','Household'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)}>
            <option value="date">Newest purchase</option>
            <option value="confidence">Highest confidence</option>
          </select>
        </View>
        <View style={styles.header}>
          <Text style={[styles.headerCell, { flex: 2 }]}>Name</Text>
          <Text style={styles.headerCell}>Brand</Text>
          <Text style={styles.headerCell}>Category</Text>
          <Text style={styles.headerCell}>Purchase Date</Text>
          <Text style={styles.headerCell}>Status</Text>
          <Text style={styles.headerCell}>Confidence</Text>
        </View>
        <FlatList
          data={items
            .filter((p) => filterRecall === 'all' ? true : filterRecall === 'recalled' ? p.isRecalled : !p.isRecalled)
            .filter((p) => filterCategory === 'All' ? true : (p.category === filterCategory))
            .sort((a, b) => {
              if (sortBy === 'confidence') {
                const ac = a.confidenceScore ?? 0;
                const bc = b.confidenceScore ?? 0;
                return bc - ac;
              } else {
                const ad = a.purchaseDate ? new Date(a.purchaseDate).getTime() : 0;
                const bd = b.purchaseDate ? new Date(b.purchaseDate).getTime() : 0;
                return bd - ad;
              }
            })
          }
          keyExtractor={(it) => it._id}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={styles.sep} />}
          ListEmptyComponent={<Text style={{ padding: 8 }}>No products yet</Text>}
        />

        <View style={styles.addForm}>
          <Text style={styles.formTitle}>Add Product</Text>
          <TextInput style={styles.input} placeholder="Product Name" value={name} onChangeText={setName} />
          <TextInput style={styles.input} placeholder="Brand (optional)" value={brand} onChangeText={setBrand} />
          <TextInput
            style={styles.input}
            placeholder="Purchase Date (YYYY-MM-DD)"
            value={purchaseDate}
            onChangeText={setPurchaseDate}
          />
          <Button title={loading ? 'Adding…' : 'Add'} onPress={onAdd} disabled={loading} />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, paddingBottom: 16 },
  actionsRow: { paddingVertical: 8, alignItems: 'flex-start' },
  filtersRow: { flexDirection: 'row', gap: 8, paddingVertical: 8, alignItems: 'center' },
  header: { flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#ddd' },
  headerCell: { flex: 1, fontWeight: '600' },
  row: { flexDirection: 'row', paddingVertical: 10 },
  cell: { flex: 1 },
  cellSmall: { flex: 1, color: '#555' },
  sep: { height: 1, backgroundColor: '#eee' },
  ok: { color: '#0a0' },
  recalled: { color: '#c00', fontWeight: '600' },
  addForm: { marginTop: 16, gap: 8 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 6 },
  formTitle: { fontWeight: '600', marginBottom: 4 },
});
