import React from 'react';
import { View, Text, StyleSheet, Platform, Pressable } from 'react-native';
import type { Product } from '../api/client';
import { getProductStatus, type ProductStatus } from '../utils/status';

export interface ProductCardProps {
  product: Product;
  onClick?: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onClick }) => {
  const [hovered, setHovered] = React.useState(false);
  const status: ProductStatus = getProductStatus(product);

  const date = product.purchaseDate ? new Date(product.purchaseDate) : null;
  const dateText = date ? date.toLocaleDateString() : '—';
  const meta = [product.brand, product.category].filter(Boolean).join(' · ') || '—';

  const confidence = typeof product.confidenceScore === 'number' ? Math.round(product.confidenceScore * 100) : null;
  const source = product.source;

  const statusStyle = status === 'recalled' ? styles.chipDanger : status === 'needs' ? styles.chipWarn : styles.chipSafe;
  const statusLabel = status === 'recalled' ? 'Recalled' : status === 'needs' ? 'Needs attention' : 'Safe';
  const warning = status === 'recalled' ? ' ⚠' : '';

  return (
    <Pressable
      onPress={onClick}
      onMouseEnter={Platform.OS === 'web' ? () => setHovered(true) : undefined}
      onMouseLeave={Platform.OS === 'web' ? () => setHovered(false) : undefined}
      style={({ pressed }) => [
        styles.card,
        (pressed || hovered) && styles.cardHover,
      ]}
      {...(Platform.OS === 'web' ? { style: [styles.card, hovered && styles.cardHover, { cursor: onClick ? 'pointer' : 'default' }] } : {})}
    >
      <View style={styles.headerRow}>
        <Text style={styles.title}>{product.normalizedName || product.name}</Text>
        <View style={[styles.chip, statusStyle]}>
          <Text style={styles.chipText}>{statusLabel}{warning}</Text>
        </View>
      </View>
      <Text style={styles.meta}>{meta}</Text>
      <View style={styles.footerRow}>
        <Text style={styles.meta}>Purchased: {dateText}</Text>
      </View>
      {(confidence !== null || source) && (
        <Text style={styles.subtle}>{confidence !== null ? `Confidence: ${confidence}%` : source ? `Source: ${source}` : ''}</Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff', borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: '#eef2f7',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1,
  },
  cardHover: {
    transform: [{ translateY: -2 }],
    shadowOpacity: 0.12, shadowRadius: 10, elevation: 3,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 16, fontWeight: '700', color: '#0f172a', flex: 1, paddingRight: 8 },
  meta: { color: '#64748b' },
  subtle: { color: '#94a3b8', marginTop: 6, fontSize: 12 },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  chip: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  chipText: { fontSize: 12, fontWeight: '700', color: '#0f172a' },
  chipSafe: { backgroundColor: '#e7f7f1', borderColor: '#00D18A', borderWidth: 1 },
  chipDanger: { backgroundColor: '#FF4C4C', borderColor: '#FF4C4C', borderWidth: 1, },
  chipWarn: { backgroundColor: '#fff7e6', borderColor: '#F59E0B', borderWidth: 1 },
});

export default ProductCard;

