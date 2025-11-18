import React from 'react';
import { View, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NavBar } from '../components/NavBar';
import { ReceiptModal } from '../components/ReceiptModal';

export const ReceiptScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [open, setOpen] = React.useState(true);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <NavBar />
      <View style={{ flex: 1, backgroundColor: '#f3f4f6' }}>
        <ReceiptModal visible={open} onClose={() => { setOpen(false); navigation.navigate('Dashboard'); }} />
      </View>
    </SafeAreaView>
  );
};

export default ReceiptScreen;

