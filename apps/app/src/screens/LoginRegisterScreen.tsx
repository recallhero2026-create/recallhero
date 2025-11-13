import React from 'react';
import { View, Text, TextInput, Button, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { useAuth } from '../auth/AuthContext';

export const LoginRegisterScreen: React.FC = () => {
  const { login, register, isLoading, error } = useAuth();
  const [mode, setMode] = React.useState<'login' | 'register'>('login');

  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');

  const onSubmit = async () => {
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
    } catch (e: any) {
      Alert.alert('Auth Error', e?.message || 'Authentication failed');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>{mode === 'login' ? 'Login' : 'Register'}</Text>
      {mode === 'register' && (
        <TextInput
          style={styles.input}
          placeholder="Name"
          value={name}
          onChangeText={setName}
        />
      )}
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.actions}>
        <Button
          title={isLoading ? 'Please wait…' : mode === 'login' ? 'Login' : 'Create Account'}
          onPress={onSubmit}
          disabled={isLoading}
        />
      </View>
      <View style={styles.switchRow}>
        <Text>{mode === 'login' ? "Don't have an account?" : 'Already have an account?'}</Text>
        <Text
          style={styles.switchLink}
          onPress={() => setMode(mode === 'login' ? 'register' : 'login')}
        >
          {mode === 'login' ? 'Register' : 'Login'}
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  title: { fontSize: 22, marginBottom: 16, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, width: '80%', borderRadius: 6, marginVertical: 8 },
  actions: { marginTop: 8 },
  switchRow: { marginTop: 16, flexDirection: 'row', gap: 8 },
  switchLink: { color: '#0366d6', marginLeft: 8 },
  error: { color: '#c00', marginTop: 6 },
});

