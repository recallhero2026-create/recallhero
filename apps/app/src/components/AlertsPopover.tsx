import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import type { AlertItem as APIAlert } from '../api/client';
import { AlertItem } from './AlertItem';

export const AlertsPopover: React.FC<{ alerts: APIAlert[]; onViewAll: () => void }> = ({ alerts, onViewAll }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recent alerts</Text>
      {alerts.length === 0 ? (
        <Text style={styles.empty}>No alerts right now. You’re all clear.</Text>
      ) : (
        alerts.slice(0, 5).map((a) => <AlertItem key={a.productId} alert={a} compact />)
      )}
      <Pressable onPress={onViewAll} {...(Platform.OS === 'web' ? { style: [styles.viewAllBtn, { cursor: 'pointer' }] } : { style: styles.viewAllBtn })}>
        <Text style={styles.viewAll}>View all alerts</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { backgroundColor: '#fff', borderRadius: 8, padding: 12, width: 320, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 3, borderWidth: 1, borderColor: '#e5e7eb' },
  title: { fontWeight: '700', marginBottom: 8, color: '#0f172a' },
  empty: { color: '#64748b' },
  viewAllBtn: { paddingTop: 8 },
  viewAll: { color: '#0366d6', fontWeight: '600' },
});

export default AlertsPopover;

