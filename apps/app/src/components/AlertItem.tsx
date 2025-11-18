import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { AlertItem as APIAlert } from '../api/client';

export type AlertType = 'recall' | 'suggestion' | 'info';

export interface AlertModel extends APIAlert {
  // Adapter type; backend fields already defined in APIAlert
}

export const getAlertType = (a: APIAlert): AlertType => {
  if (a.recallInfo) return 'recall';
  if (Array.isArray(a.replacementSuggestions) && a.replacementSuggestions.length > 0) return 'suggestion';
  return 'info';
};

const typeColor = (t: AlertType) => t === 'recall' ? '#FF4C4C' : t === 'suggestion' ? '#F59E0B' : '#4DA6FF';
const typeLabel = (t: AlertType) => t === 'recall' ? 'Recall' : t === 'suggestion' ? 'Suggestion' : 'Info';

export const formatRelative = (date?: string) => {
  if (!date) return '';
  const d = new Date(date).getTime();
  const diff = Date.now() - d;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
};

export const AlertItem: React.FC<{ alert: APIAlert; compact?: boolean }> = ({ alert, compact }) => {
  const t = getAlertType(alert);
  if (compact) {
    return (
      <View style={styles.compactRow}>
        <View style={[styles.dot, { backgroundColor: typeColor(t) }]} />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={styles.compactTitle}>{alert.normalizedName || alert.name}</Text>
          <Text style={styles.compactTime}>{formatRelative(alert.createdAt)}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.timelineRow}>
      <View style={[styles.dot, { backgroundColor: typeColor(t) }]} />
      <View style={styles.card}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={styles.title}>{alert.normalizedName || alert.name}</Text>
          <View style={[styles.badge, { backgroundColor: `${typeColor(t)}22`, borderColor: typeColor(t) }]}>
            <Text style={[styles.badgeText, { color: typeColor(t) }]}>{typeLabel(t)}</Text>
          </View>
        </View>
        <Text style={styles.meta}>{new Date(alert.createdAt || '').toLocaleString()}</Text>
        {alert.recallInfo?.title ? <Text style={{ marginTop: 4 }}>{alert.recallInfo.title}</Text> : null}
        {alert.productId ? (
          <Text style={styles.meta}>Product: {alert.normalizedName || alert.name}</Text>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  timelineRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16 },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 12, marginRight: 12 },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 12, flex: 1, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  title: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  meta: { color: '#64748b' },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, borderWidth: 1 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  compactRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  compactTitle: { color: '#0f172a', fontWeight: '600' },
  compactTime: { color: '#64748b', fontSize: 12 },
});

export default AlertItem;

