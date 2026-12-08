import { LinearGradient } from 'expo-linear-gradient';
import { Building2 } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Palette, Radius, Spacing } from '@/constants/theme';

export default function SplashRoute() {
  return (
    <LinearGradient
      colors={[Palette.forest, Palette.forestDark]}
      style={styles.container}
    >
      <View style={styles.logoCircle}>
        <Building2 size={44} color={Palette.forest} strokeWidth={2.2} />
      </View>
      <Text style={styles.brand}>PG Finder</Text>
      <Text style={styles.tagline}>Thoughtful stays, matched to your life.</Text>
      <ActivityIndicator
        size="small"
        color="#CBE7D8"
        style={styles.loader}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: Radius.xl,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  brand: {
    fontSize: 32,
    fontWeight: '800',
    color: Palette.white,
    letterSpacing: -0.8,
  },
  tagline: {
    fontSize: 15,
    color: '#CBE7D8',
    marginTop: 6,
  },
  loader: {
    marginTop: Spacing.xxl,
  },
});
