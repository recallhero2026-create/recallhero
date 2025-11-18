import React from 'react';
import { SafeAreaView, Text } from 'react-native';
import { NavigationContainer, DefaultTheme, LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, useAuth } from './src/auth/AuthContext';
import { LoginRegisterScreen } from './src/screens/LoginRegisterScreen';
import { ProductsScreen } from './src/screens/ProductsScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { ReceiptScreen } from './src/screens/ReceiptScreen';
import { AlertsScreen } from './src/screens/AlertsScreen';
import { BuyCheckScreen } from './src/screens/BuyCheckScreen';
import { WishlistScreen } from './src/screens/WishlistScreen';
import { HouseholdSharingScreen } from './src/screens/HouseholdSharingScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';

type RootStackParamList = {
  Login: undefined;
  Dashboard: undefined;
  Products: undefined;
  Receipt: undefined;
  Alerts: undefined;
  BuyCheck: undefined;
  Wishlist: undefined;
  Household: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['http://localhost:19006', 'http://localhost:8081', 'http://localhost:3000', 'http://localhost:5173'],
  config: {
    screens: {
      Login: 'login',
      Dashboard: 'app/dashboard',
      Products: 'app/products',
      Receipt: 'app/receipt',
      Alerts: 'app/alerts',
      BuyCheck: 'app/buycheck',
      Wishlist: 'app/wishlist',
      Household: 'app/household',
      Settings: 'app/settings',
    },
  },
};

function RootNavigator() {
  const { token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>Loading…</Text>
      </SafeAreaView>
    );
  }

  return (
    <Stack.Navigator initialRouteName={token ? 'Dashboard' : 'Login'}>
      {!token ? (
        <Stack.Screen name="Login" component={LoginRegisterScreen} options={{ headerShown: false }} />
      ) : (
        <>
          <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Products" component={ProductsScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Receipt" component={ReceiptScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Alerts" component={AlertsScreen} options={{ headerShown: false }} />
          <Stack.Screen name="BuyCheck" component={BuyCheckScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Wishlist" component={WishlistScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Household" component={HouseholdSharingScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Settings" component={SettingsScreen} options={{ headerShown: false }} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer theme={DefaultTheme} linking={linking}>
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}
