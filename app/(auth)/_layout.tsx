import { Stack } from 'expo-router';
import React from 'react';
import { Palette } from '@/constants/theme';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Palette.background },
      }}
    >
      <Stack.Screen name="welcome" />
      <Stack.Screen name="login" />
      <Stack.Screen name="signup-user" />
      <Stack.Screen name="signup-owner" />
    </Stack>
  );
}
