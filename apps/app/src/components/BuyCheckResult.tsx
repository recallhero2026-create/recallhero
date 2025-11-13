import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import type { BuyCheckResult } from '../api/client';

type Props = {
  result: BuyCheckResult;
  onAddWishlist: () => Promise<void> | void;
  onBack: () => void;
  onScanAgain?: () => void;
};

export const BuyCheckResultView: React.FC<Props> = ({ result, onAddWishlist, onBack, onScanAgain }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{result.normalizedName || result.name}</Text>
      <Text style={styles.meta}>{[result.brand, result.category].filter(Boolean).join(' · ')}</Text>
      <View style={[styles.verdict, result.recalled ? styles.bad : styles.good]}>
        <Text style={styles.verdictText}>
          {result.recalled ? 'Recall issued – Not safe' : 'Safe to buy – no recalls found.'}
        </Text>
      </View>
      {result.recallInfo?.title ? <Text style={styles.summary}>{result.recallInfo.title}</Text> : null}
      {typeof result.confidenceScore === 'number' ? (
        <Text style={styles.conf}>Match confidence: {Math.round(result.confidenceScore * 100)}%</Text>
      ) : null}

      <View style={styles.actions}>
        <Button title="Add to Wishlist" onPress={() => void onAddWishlist()} />
        {onScanAgain ? <Button title="Scan again" onPress={onScanAgain} /> : null}
        <Button title="Back" onPress={onBack} />
      </View>
      <Text style={styles.note}>Recommendation: consider a different model or check later for a safe batch.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, gap: 8 },
  title: { fontSize: 18, fontWeight: '700' },
  meta: { color: '#555' },
  verdict: { padding: 10, borderRadius: 6 },
  good: { backgroundColor: '#e6ffed', borderWidth: 1, borderColor: '#b7f5c8' },
  bad: { backgroundColor: '#ffecec', borderWidth: 1, borderColor: '#ffb3b3' },
  verdictText: { fontWeight: '600' },
  summary: { marginTop: 4 },
  conf: { color: '#555' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  note: { marginTop: 8, color: '#666' },
});

export default BuyCheckResultView;

