import { Jersey10_400Regular, useFonts } from '@expo-google-fonts/jersey-10';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function Layout() {
  const [loaded, error] = useFonts({ Jersey10_400Regular });
  const ready = loaded || !!error; // ohne Schrift lieber schlicht als gar nicht
  useEffect(() => { if (ready) SplashScreen.hideAsync(); }, [ready]);
  if (!ready) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="breathe" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="walk" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="garden" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="play/wut" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="play/streicheln" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="play/lichter" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="play/blasen" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="play/steine" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="play/strohhalm" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="play/soldat" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="play/woerter" options={{ animation: 'fade', gestureEnabled: false }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
