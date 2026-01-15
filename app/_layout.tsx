import { ThemeProvider } from '@/hooks/useAppTheme';
import { BiodataProvider } from '@/hooks/useBiodataForm';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <BiodataProvider>
        <>
          <StatusBar style="auto" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          </Stack>
        </>
      </BiodataProvider>
    </ThemeProvider>
  );
}