import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Link, useNavigation } from '@react-navigation/native';
import { useAuth } from '../auth/AuthContext';

export const NavBar: React.FC = () => {
  const nav = useNavigation<any>();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    // For web linking, navigate to login route
    nav.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.brand}>RecallHero</Text>
      <View style={styles.links}>
        {/* Link from react-navigation works with web */}
        {/* @ts-ignore - Link type expects specific props; for web string path works */}
        <Link to={{ screen: 'Products' }} style={styles.linkText}>
          My Products
        </Link>
        {/* @ts-ignore */}
        <Link to={{ screen: 'Receipt' }} style={styles.linkText}>
          Upload Receipt
        </Link>
        {/* @ts-ignore */}
        <Link to={{ screen: 'BuyCheck' }} style={styles.linkText}>
          BuyCheck
        </Link>
        {/* @ts-ignore */}
        <Link to={{ screen: 'Alerts' }} style={styles.linkText}>
          Alerts
        </Link>
        <Pressable onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
  },
  brand: { fontSize: 18, fontWeight: '600' },
  links: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  linkText: { marginHorizontal: 8, color: '#0366d6' },
  logoutBtn: { marginLeft: 8, paddingHorizontal: 8, paddingVertical: 4, backgroundColor: '#eee', borderRadius: 4 },
  logoutText: { color: '#333' },
});
