import React from 'react';
import { View, Text, StyleSheet, Button } from 'react-native';
import type { BuyCheckResult } from '../api/client';

export type BuyCheckStatus = 'idle' | 'success' | 'error';

export interface BuyCheckResultCardProps {
  status: BuyCheckStatus;
  data?: BuyCheckResult | null;
  errorMessage?: string | null;
  onAddToWishlist?: () => void;
}

// Renders a result card for BuyCheck states.
// - idle: friendly prompt
// - error: red-accent card with a message
// - success: safe (green) vs recalled (red) based on data.recalled or presence of recallInfo
export const BuyCheckResultCard: React.FC<BuyCheckResultCardProps> = ({ status, data, errorMessage, onAddToWishlist }) => {
  if (status === 'idle') {
    return (
      <View style={styles.card}>
        <Text style={styles.icon}>ℹ️</Text>
        <Text style={styles.title}>Ready to check a product</Text>
        <Text style={styles.sub}>Enter a barcode to see if this product is safe to buy.</Text>
      </View>
    );
  }

  if (status === 'error') {
    return (
      <View style={[styles.card, styles.errorBg]}>
        <Text style={styles.icon}>⚠️</Text>
        <Text style={styles.title}>We couldn’t check this barcode</Text>
        <Text style={styles.sub}>{errorMessage || 'Please try again in a moment.'}</Text>
      </View>
    );
  }

  // success
  const isRecalled = !!(data?.recalled || data?.recallInfo);
  const headline = isRecalled ? 'This product has a recall.' : 'Safe to buy.';
  const accentStyle = isRecalled ? styles.danger : styles.safe;

  return (
    <View style={[styles.card, accentStyle]}>
      <Text style={styles.icon}>{isRecalled ? '🚫' : '✅'}</Text>
      <Text style={styles.title}>{headline}</Text>
      <Text style={styles.sub}>{isRecalled ? 'We found recall information for this item.' : 'No recalls found for this product.'}</Text>
      <View style={{ marginTop: 8 }}>
        <Text style={styles.meta}>{[data?.normalizedName || data?.name, data?.brand, data?.category].filter(Boolean).join(' · ')}</Text>
        {isRecalled && data?.recallInfo?.title ? (
          <Text style={styles.meta}>Summary: {data.recallInfo.title}</Text>
        ) : null}
        {isRecalled && data?.recallInfo?.recallDate ? (
          <Text style={styles.meta}>Recall Date: {new Date(data.recallInfo.recallDate).toLocaleDateString()}</Text>
        ) : null}
      </View>
      <View style={{ marginTop: 10, alignSelf: 'flex-start', flexDirection: 'row', gap: 8 }}>
        <Button title="Add to Wishlist" onPress={onAddToWishlist} disabled={!onAddToWishlist} />
        {isRecalled ? <Button title="View details" onPress={() => { /* TODO: wire to recall details */ }} /> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  icon: { fontSize: 24 },
  title: { fontSize: 18, fontWeight: '800', color: '#0f172a', marginTop: 4 },
  sub: { color: '#64748b', marginTop: 2 },
  meta: { color: '#64748b' },
  safe: { borderWidth: 1, borderColor: '#00D18A', backgroundColor: '#e7f7f1' },
  danger: { borderWidth: 1, borderColor: '#FF4C4C', backgroundColor: '#ffecec' },
  errorBg: { borderWidth: 1, borderColor: '#fecaca', backgroundColor: '#fee2e2' },
});

export default BuyCheckResultCard;

