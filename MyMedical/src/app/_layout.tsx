import { Stack } from "expo-router";

import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { SymptomsProvider } from '@/src/lib/symptoms';
import '@/src/global.css';

export default function RootLayout() {
  return (
    <GluestackUIProvider mode="dark">
      <SymptomsProvider>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="log-symptom" options={{ title: 'Log Symptom', presentation: 'modal' }} />
        </Stack>
      </SymptomsProvider>
    </GluestackUIProvider>
  )
}
