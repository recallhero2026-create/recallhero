import React from 'react';
import { View, Text, TextInput, Button, SafeAreaView, Alert } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { NavBar } from '../components/NavBar';
import { getHouseholdCode, joinHousehold } from '../api/client';

export const HouseholdSharingScreen: React.FC = () => {
  const { token } = useAuth();
  const [code, setCode] = React.useState<string>('');
  const [invite, setInvite] = React.useState<string>('');

  const fetchCode = React.useCallback(async () => {
    if (!token) return;
    try {
      const res = await getHouseholdCode(token);
      setCode(res.householdId);
    } catch (e: any) {
      // ignore
    }
  }, [token]);

  React.useEffect(() => { fetchCode(); }, [fetchCode]);

  const onJoin = async () => {
    if (!token) return;
    try {
      const res = await joinHousehold(token, invite);
      if (res.ok) {
        Alert.alert('Joined', 'Household joined successfully.');
        setInvite('');
        fetchCode();
      }
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to join household');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <NavBar />
      <View style={{ padding: 16 }}>
        <Text style={{ fontSize: 18, fontWeight: '600' }}>Household Sharing</Text>
        <Text style={{ marginTop: 8 }}>Your Household Code</Text>
        <Text selectable style={{ padding: 10, borderWidth: 1, borderColor: '#ccc', borderRadius: 6, marginTop: 4 }}>{code || 'Loading…'}</Text>

        <Text style={{ marginTop: 16 }}>Join a household</Text>
        <TextInput
          placeholder="Invite code"
          value={invite}
          onChangeText={setInvite}
          style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 10, marginTop: 4 }}
        />
        <Button title="Join Household" onPress={onJoin} />
        <Text style={{ marginTop: 8, color: '#666' }}>
          Joining a household will merge product lists. All members share the same vault and wishlist.
        </Text>
      </View>
    </SafeAreaView>
  );
};

export default HouseholdSharingScreen;

