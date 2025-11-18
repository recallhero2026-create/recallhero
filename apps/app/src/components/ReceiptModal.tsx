import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform, Button } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { uploadReceipt, addProduct, type Product } from '../api/client';

type Step = 'idle' | 'uploading' | 'processing' | 'results' | 'error';

export const ReceiptModal: React.FC<{ visible: boolean; onClose: () => void }> = ({ visible, onClose }) => {
  const { token } = useAuth();

  // Step-based state machine for the modal flow
  const [currentStep, setCurrentStep] = React.useState<Step>('idle');
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [detected, setDetected] = React.useState<Product[]>([]);
  const [selectedIds, setSelectedIds] = React.useState<Record<string, boolean>>({});
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [visibleCount, setVisibleCount] = React.useState(0); // staggered list animation
  const [dragOver, setDragOver] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  // Reset all local state when modal closes
  React.useEffect(() => {
    if (!visible) {
      setCurrentStep('idle');
      setSelectedFile(null);
      setDetected([]);
      setSelectedIds({});
      setErrorMessage(null);
      setVisibleCount(0);
      setDragOver(false);
      setSaving(false);
    }
  }, [visible]);

  const onFileChange = (e: any) => {
    const f = e?.target?.files?.[0];
    if (f) void handleFile(f);
  };

  const handleFile = async (file: File) => {
    if (!token) return;
    setSelectedFile(file);
    setErrorMessage(null);
    setCurrentStep('uploading');
    // Brief uploading state, then processing while request runs
    setTimeout(() => setCurrentStep('processing'), 250);
    try {
      const res = await uploadReceipt(token, file);
      const list = res.products || [];
      setDetected(list);
      const initialSel: Record<string, boolean> = {};
      list.forEach((p) => { initialSel[p._id] = true; });
      setSelectedIds(initialSel);
      // Staggered reveal animation (web-friendly)
      setVisibleCount(0);
      list.forEach((_, i) => {
        setTimeout(() => setVisibleCount((c) => Math.min(c + 1, list.length)), 60 * (i + 1));
      });
      setCurrentStep('results');
    } catch (e: any) {
      setErrorMessage(e?.message || 'Failed to upload/scan receipt');
      setCurrentStep('error');
    }
  };

  const toggleSelected = (id: string) => {
    setSelectedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const selectedCount = React.useMemo(() => Object.values(selectedIds).filter(Boolean).length, [selectedIds]);

  const onAddSelected = async () => {
    if (!token) return;
    const toAdd = detected.filter((p) => selectedIds[p._id]);
    if (toAdd.length === 0) return;
    try {
      setSaving(true);
      for (const p of toAdd) {
        await addProduct(token, { name: p.normalizedName || p.name, brand: p.brand, purchaseDate: p.purchaseDate });
      }
      onClose();
    } catch (e: any) {
      setErrorMessage(e?.message || 'Failed to add items');
      setSaving(false);
    }
  };

  if (!visible) return null;

  // Header
  const Header = (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
      <View>
        <Text style={styles.title}>Upload & scan receipt</Text>
        <Text style={styles.subtitle}>We’ll extract products automatically and add them to your Vault.</Text>
      </View>
      <Pressable onPress={onClose} style={({ pressed }) => [styles.closeBtn, pressed && { backgroundColor: '#f1f5f9' }]} {...(Platform.OS === 'web' ? { style: [styles.closeBtn, { cursor: 'pointer' }] } : {})}>
        <Text style={{ fontSize: 18 }}>✕</Text>
      </Pressable>
    </View>
  );

  // Drag-and-drop area (web) with basic drag-over visuals
  const DropZone = (
    <View
      style={[styles.dropArea, dragOver && styles.dropAreaOver]}
      // @ts-ignore react-native-web drag events
      onDragOver={Platform.OS === 'web' ? (e) => { e.preventDefault?.(); setDragOver(true); } : undefined}
      // @ts-ignore
      onDragEnter={Platform.OS === 'web' ? (e) => { e.preventDefault?.(); setDragOver(true); } : undefined}
      // @ts-ignore
      onDragLeave={Platform.OS === 'web' ? () => setDragOver(false) : undefined}
      // @ts-ignore
      onDrop={Platform.OS === 'web' ? (e) => { e.preventDefault?.(); setDragOver(false); const f = e.dataTransfer?.files?.[0]; if (f) void handleFile(f); } : undefined}
    >
      <Text style={{ fontSize: 28, marginBottom: 6 }}>🧾</Text>{/* TODO: replace with icon set */}
      <Text style={{ fontWeight: '700', color: '#0f172a', textAlign: 'center' }}>Drag & drop a receipt image or PDF here</Text>
      <Text style={{ color: '#64748b', marginTop: 4, textAlign: 'center' }}>JPG, PNG, PDF • up to 10 MB</Text>
      {Platform.OS === 'web' ? (
        <Pressable onPress={() => (document.getElementById('receipt-file-input') as HTMLInputElement | null)?.click()} style={({ pressed }) => [styles.linkBtn, pressed && { opacity: 0.8 }]} {...(Platform.OS === 'web' ? { style: [styles.linkBtn, { cursor: 'pointer' }] } : {})}>
          <Text style={{ color: '#0366d6', fontWeight: '600' }}>Choose file</Text>
        </Pressable>
      ) : null}
      {Platform.OS === 'web' ? (
        <input id="receipt-file-input" type="file" accept="image/*,.pdf" onChange={onFileChange} style={{ display: 'none' }} />
      ) : (
        <Text style={{ marginTop: 8, color: '#64748b' }}>Receipt upload is supported on web in this MVP.</Text>
      )}
      {currentStep === 'error' && errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}
    </View>
  );

  // Uploading/processing view with indeterminate progress
  const LoadingView = (
    <View style={{ alignItems: 'center', paddingVertical: 16 }}>
      <Text style={styles.loadingTitle}>{currentStep === 'uploading' ? 'Uploading receipt…' : 'Scanning receipt…'}</Text>
      {selectedFile ? <Text style={styles.loadingSub}>{selectedFile.name}</Text> : null}
      <View style={styles.scanBar}><View style={styles.scanInner} /></View>
    </View>
  );

  // Results list with selection and stagger animation
  const ResultsView = (
    <View style={{ gap: 8 }}>
      {detected.length > 0 ? (
        <>
          <Text style={styles.resultsTitle}>Detected products</Text>
          <Text style={styles.resultsSub}>Select the items you’d like to add to your Vault.</Text>
          <View style={{ marginTop: 6 }}>
            {detected.slice(0, visibleCount).map((p, idx) => {
              const checked = !!selectedIds[p._id];
              return (
                <View key={p._id} style={[styles.detectRow, Platform.OS === 'web' ? { opacity: 0.0, animationName: 'fadeInUp', animationDuration: '300ms', animationFillMode: 'forwards', animationDelay: `${idx * 50}ms` } as any : {}]}>
                  {Platform.OS === 'web' ? (
                    // eslint-disable-next-line react/no-unknown-property
                    <input type="checkbox" checked={checked} onChange={() => toggleSelected(p._id)} style={{ marginRight: 8 }} />
                  ) : (
                    <Pressable onPress={() => toggleSelected(p._id)} style={{ width: 20, height: 20, borderRadius: 4, borderWidth: 1, borderColor: '#cbd5e1', marginRight: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: checked ? '#4DA6FF' : '#fff' }}>
                      {checked ? <Text style={{ color: '#fff' }}>✓</Text> : null}
                    </Pressable>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '600', color: '#0f172a' }}>{p.normalizedName || p.name}</Text>
                    <Text style={{ color: '#64748b' }}>{[p.brand, p.category].filter(Boolean).join(' · ')}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </>
      ) : (
        <View style={{ alignItems: 'center', paddingVertical: 16 }}>
          <Text style={{ fontWeight: '700', color: '#0f172a' }}>We couldn’t confidently detect any items from this receipt.</Text>
          <Text style={{ color: '#64748b', marginTop: 4, textAlign: 'center' }}>You can still add products manually in your Vault.</Text>
          <View style={{ marginTop: 12 }}>
            <Button title="Close" onPress={onClose} />
          </View>
        </View>
      )}
    </View>
  );

  // Footer note (not shown during loading states)
  const FooterNote = (
    <Text style={styles.footerNote}>We never store your receipts after scanning. Only the products are saved.</Text>
  );

  return (
    <View style={styles.backdrop}>
      <View style={styles.modal}>
        {Header}

        {currentStep === 'idle' || currentStep === 'error' ? DropZone : null}

        {(currentStep === 'uploading' || currentStep === 'processing') ? LoadingView : null}

        {currentStep === 'results' ? ResultsView : null}

        {currentStep === 'results' && detected.length > 0 ? (
          <View style={styles.footerBar}>
            <Text style={{ color: '#475569' }}>{selectedCount} items selected</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button title="Cancel" onPress={onClose} disabled={saving} />
              <Button title={saving ? 'Adding…' : 'Add to Vault'} onPress={onAddSelected} disabled={saving || selectedCount === 0} />
            </View>
          </View>
        ) : null}

        {currentStep === 'idle' ? (
          <View style={{ marginTop: 12, alignSelf: 'flex-start' }}>
            <Button title="Upload & Scan" onPress={() => selectedFile ? void handleFile(selectedFile) : undefined} disabled={!selectedFile} />
          </View>
        ) : null}

        {currentStep !== 'uploading' && currentStep !== 'processing' ? FooterNote : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center', padding: 16 },
  modal: { width: 720, maxWidth: '100%', backgroundColor: '#fff', borderRadius: 12, padding: 16, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  title: { fontSize: 18, fontWeight: '800', color: '#0f172a' },
  subtitle: { color: '#64748b' },
  closeBtn: { paddingHorizontal: 8, paddingVertical: 6, borderRadius: 6 },
  dropArea: { borderWidth: 2, borderColor: '#e5e7eb', borderStyle: 'dashed', borderRadius: 12, padding: 24, backgroundColor: '#f8fafc', alignItems: 'center', justifyContent: 'center' },
  dropAreaOver: { borderColor: '#4DA6FF', backgroundColor: '#eef6ff' },
  scanBar: { height: 4, backgroundColor: '#e5e7eb', overflow: 'hidden', borderRadius: 2, marginTop: 12, width: '100%' },
  scanInner: { width: '30%', height: '100%', backgroundColor: '#4DA6FF' },
  detectRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f1f5f9', flexDirection: 'row', alignItems: 'center' },
  linkBtn: { marginTop: 10, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 6, backgroundColor: '#e2e8f0' },
  loadingTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  loadingSub: { color: '#64748b', marginTop: 4, marginBottom: 8 },
  resultsTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  resultsSub: { color: '#64748b' },
  footerBar: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#e5e7eb', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footerNote: { color: '#94a3b8', marginTop: 10, textAlign: 'center', fontSize: 12 },
  errorText: { color: '#dc2626', marginTop: 8 },
});

export default ReceiptModal;

