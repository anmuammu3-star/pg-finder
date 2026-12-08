import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import 'react-native-reanimated';
import { Palette } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const bootstrapApp = useAppStore((s) => s.bootstrapApp);
  const authInitialized = useAppStore((s) => s.authInitialized);
  const user = useAppStore((s) => s.user);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    bootstrapApp();
  }, [bootstrapApp]);

  useEffect(() => {
    if (!authInitialized) return;
    SplashScreen.hideAsync().catch(() => {});

    const rootSegment = segments[0];
    if (!user) {
      if (rootSegment !== '(auth)') {
        router.replace('/(auth)/welcome');
      }
      return;
    }

    if (user.role === 'user') {
      if (
        rootSegment !== '(user)' &&
        rootSegment !== 'pg' &&
        rootSegment !== 'preferences'
      ) {
        router.replace('/(user)/home');
      }
    } else if (user.role === 'owner') {
      if (rootSegment !== '(owner)' && rootSegment !== 'pg') {
        router.replace('/(owner)/dashboard');
      }
    }
  }, [authInitialized, user, segments, router]);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Palette.background },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(user)" />
        <Stack.Screen name="(owner)" />
        <Stack.Screen
          name="pg/[id]"
          options={{
            headerShown: true,
            title: 'PG Details',
            headerTintColor: Palette.forest,
            headerStyle: { backgroundColor: Palette.white },
            headerShadowVisible: false,
          }}
        />
        <Stack.Screen
          name="preferences"
          options={{
            headerShown: true,
            title: 'Smart Match Preferences',
            headerTintColor: Palette.forest,
            headerStyle: { backgroundColor: Palette.white },
            headerShadowVisible: false,
          }}
        />
      </Stack>
    </>
  );
}
