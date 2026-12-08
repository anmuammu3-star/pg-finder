import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ArrowRight, Building2, Home, ShieldCheck, Sparkles } from 'lucide-react-native';
import React from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { Badge } from '@/components/ui/Badge';
import { Palette, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';

export default function WelcomeRoleScreen() {
  const router = useRouter();
  const setSelectedRoleDraft = useAppStore((s) => s.setSelectedRoleDraft);

  const chooseRole = (role: 'user' | 'owner') => {
    setSelectedRoleDraft(role);
    if (role === 'user') {
      router.push('/(auth)/signup-user');
    } else {
      router.push('/(auth)/signup-owner');
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.brandBadge}>
            <Image
              source={require('@/assets/images/icon.png')}
              style={styles.brandLogo}
              contentFit="cover"
            />
          </View>
          <Badge
            label="Smart Match • Verified Stays"
            tone="emerald"
            icon={<Sparkles size={12} color={Palette.forest} />}
          />
          <Text style={styles.title}>Find a PG that truly fits your routine.</Text>
          <Text style={styles.subtitle}>
            Discover transparent rents, Smart Match scores, and privacy-first property tools in one calm experience.
          </Text>
        </View>

        <View style={styles.cardsWrap}>
          <Pressable
            onPress={() => chooseRole('user')}
            accessibilityRole="button"
            accessibilityLabel="Continue as PG Seeker"
            style={({ pressed }) => [
              styles.roleCard,
              Shadows.card,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.roleIconWrap}>
              <Home size={24} color={Palette.forest} />
            </View>
            <View style={styles.roleBody}>
              <Text style={styles.roleTitle}>I’m looking for a PG</Text>
              <Text style={styles.roleDesc}>
                Compare stays side-by-side, see Smart Match scores, and discover PGs near your campus or office.
              </Text>
            </View>
            <ArrowRight size={20} color={Palette.forest} />
          </Pressable>

          <Pressable
            onPress={() => chooseRole('owner')}
            accessibilityRole="button"
            accessibilityLabel="Continue as PG Owner"
            style={({ pressed }) => [
              styles.roleCard,
              Shadows.card,
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.roleIconWrap, { backgroundColor: Palette.forest }]}>
              <Building2 size={24} color={Palette.white} />
            </View>
            <View style={styles.roleBody}>
              <Text style={styles.roleTitle}>I’m a PG Owner</Text>
              <Text style={styles.roleDesc}>
                List properties with multi-photo galleries, manage room sharing plans, and track interest privately.
              </Text>
            </View>
            <ArrowRight size={20} color={Palette.forest} />
          </Pressable>
        </View>

        <View style={styles.privacyBox}>
          <ShieldCheck size={18} color={Palette.forest} />
          <Text style={styles.privacyText}>
            Privacy by design: PG owners see only aggregate favourite counts — never seeker personal details.
          </Text>
        </View>

        <View style={styles.loginFooter}>
          <Text style={styles.haveAccount}>Already have a PG Finder account?</Text>
          <AppButton
            title="Sign In to Existing Account"
            variant="outline"
            onPress={() => router.push('/(auth)/login')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  scroll: {
    padding: Spacing.xl,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.xxxl,
  },
  hero: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  brandBadge: {
    width: 60,
    height: 60,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    backgroundColor: Palette.forest,
    marginBottom: 4,
  },
  brandLogo: {
    width: '100%',
    height: '100%',
  },
  title: {
    ...Typography.display,
  },
  subtitle: {
    ...Typography.body,
    color: Palette.textSecondary,
  },
  cardsWrap: {
    gap: Spacing.base,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Palette.white,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Palette.border,
  },
  pressed: {
    opacity: 0.9,
    borderColor: Palette.forest,
  },
  roleIconWrap: {
    width: 50,
    height: 50,
    borderRadius: Radius.md,
    backgroundColor: Palette.forestTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleBody: {
    flex: 1,
  },
  roleTitle: {
    ...Typography.h3,
    marginBottom: 4,
  },
  roleDesc: {
    ...Typography.caption,
    color: Palette.textSecondary,
    lineHeight: 19,
  },
  privacyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Palette.forestTint,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.xl,
  },
  privacyText: {
    flex: 1,
    fontSize: 12,
    color: Palette.forest,
    fontWeight: '500',
    lineHeight: 17,
  },
  loginFooter: {
    marginTop: Spacing.xxl,
    gap: Spacing.sm,
  },
  haveAccount: {
    ...Typography.caption,
    textAlign: 'center',
    color: Palette.textSecondary,
  },
});
