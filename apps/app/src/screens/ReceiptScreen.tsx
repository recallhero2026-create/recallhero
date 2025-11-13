import React from 'react';
import { View, Text, Button, StyleSheet, SafeAreaView, Platform, Alert } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { NavBar } from '../components/NavBar';
import { Product, uploadReceipt } from '../api/client';

export const ReceiptScreen: React.FC = () => {
  const { token } = useAuth();
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [result, setResult] = React.useState<{ products?: Product[]; added?: number } | null>(null);

  const onFileChange = (e: any) => {
    const f = e?.target?.files?.[0];
    if (f) setSelectedFile(f);
  };

  const onUpload = async () => {
    if (!token) return;
    if (!selectedFile) {
      Alert.alert('Select a file', 'Please choose an image file');
      return;
    }
    try {
      setUploading(true);
      const res = await uploadReceipt(token, selectedFile);
      setResult(res);
    } catch (e: any) {
      Alert.alert('Upload Error', e?.message || 'Failed to upload');
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <NavBar />
      <View style={styles.container}>
        <Text style={styles.title}>Upload Receipt</Text>
        {Platform.OS === 'web' ? (
          <input type="file" accept="image/*" onChange={onFileChange} />
        ) : (
          <Text>Receipt upload is supported on web in this MVP.</Text>
        )}
        <View style={{ height: 8 }} />
        <Button title={uploading ? 'Uploading…' : 'Upload & Scan Receipt'} onPress={onUpload} disabled={uploading || !selectedFile} />

        {result ? (
          <View style={{ marginTop: 16 }}>
            <Text>
              {result.added ? `${result.added} items added to your vault` : ''}
            </Text>
            {result.products && result.products.length > 0 ? (
              <View style={{ marginTop: 8 }}>
                {result.products.map((p) => (
                  <Text key={p._id}>
                    {(p.normalizedName || p.name)} {p.category ? `· ${p.category}` : ''} {p.isRecalled ? '· RECALLED' : ''}
                  </Text>
                ))}
              </View>
            ) : null}
            <Text style={{ marginTop: 8, color: '#555' }}>We’ll continue to watch these items for future recalls.</Text>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
});
