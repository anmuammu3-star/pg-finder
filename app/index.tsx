import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Palette, Radius, Spacing } from '@/constants/theme';

export default function SplashRoute() {
  return (
    <LinearGradient
      colors={[Palette.forest, Palette.forestDark]}
      style={styles.container}
    >
      <View style={styles.logoFrame}>
        <Image
          source={require('@/assets/images/icon.png')}
          style={styles.logoImage}
          contentFit="cover"
        />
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
  logoFrame: {
    width: 104,
    height: 104,
    borderRadius: Radius.xl + 4,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.22)',
    marginBottom: Spacing.lg,
  },
  logoImage: {
    width: '100%',
    height: '100%',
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
