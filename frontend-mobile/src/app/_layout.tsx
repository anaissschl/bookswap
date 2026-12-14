import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { colors } from '@/constants/bookswap';
import { CatalogueProvider } from '@/state/catalogue';

export default function RootLayout() {
  return (
    <CatalogueProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerStyle: { backgroundColor: colors.primary }, headerTintColor: colors.white, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="index" options={{ title: 'BookSwap', headerShown: false }} />
        <Stack.Screen name="share" options={{ title: 'Partager un livre', presentation: 'modal' }} />
      </Stack>
    </CatalogueProvider>
  );
}
