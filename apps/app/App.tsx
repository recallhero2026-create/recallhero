import React from 'react';
import { SafeAreaView, Text } from 'react-native';
import { NavigationContainer, DefaultTheme, LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, useAuth } from './src/auth/AuthContext';
import { LoginRegisterScreen } from './src/screens/LoginRegisterScreen';
import { ProductsScreen } from './src/screens/ProductsScreen';
import { ReceiptScreen } from './src/screens/ReceiptScreen';
import { AlertsScreen } from './src/screens/AlertsScreen';
import { BuyCheckScreen } from './src/screens/BuyCheckScreen';

type RootStackParamList = {
  Login: undefined;
  Products: undefined;
  Receipt: undefined;
  Alerts: undefined;
  BuyCheck: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['http://localhost:19006', 'http://localhost:8081', 'http://localhost:3000', 'http://localhost:5173'],
  config: {
    screens: {
      Login: 'login',
      Products: 'app/products',
      Receipt: 'app/receipt',
      Alerts: 'app/alerts',
      BuyCheck: 'app/buycheck',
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
    <Stack.Navigator>
      {!token ? (
        <Stack.Screen name="Login" component={LoginRegisterScreen} options={{ headerShown: false }} />
      ) : (
        <>
          <Stack.Screen name="Products" component={ProductsScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Receipt" component={ReceiptScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Alerts" component={AlertsScreen} options={{ headerShown: false }} />
          <Stack.Screen name="BuyCheck" component={BuyCheckScreen} options={{ headerShown: false }} />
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
