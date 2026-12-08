import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';

interface State {
  hasError: boolean;
}

export class MapErrorBoundary extends React.Component<
  { children: React.ReactNode; fallbackMessage?: string },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.fallback}>
          <Text style={styles.title}>Map Preview Unavailable</Text>
          <Text style={styles.sub}>
            {this.props.fallbackMessage ||
              'Add a Google Maps Android API key in app.json to display interactive map tiles.'}
          </Text>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    backgroundColor: Palette.forestTint,
    borderRadius: Radius.lg,
  },
  title: {
    ...Typography.h3,
    color: Palette.forest,
    marginBottom: 4,
  },
  sub: {
    ...Typography.caption,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
});
