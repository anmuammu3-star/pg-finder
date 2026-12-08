import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Palette, Radius, Shadows, Spacing } from '@/constants/theme';

interface AppCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
  elevated?: boolean;
}

export function AppCard({
  children,
  style,
  padded = true,
  elevated = false,
}: AppCardProps) {
  return (
    <View
      style={[
        styles.card,
        elevated ? Shadows.card : Shadows.subtle,
        padded && styles.padded,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  padded: {
    padding: Spacing.base,
  },
});
