import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { ArrowLeft, Eye, EyeOff, Lock, Mail } from 'lucide-react-native';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppInput } from '@/components/ui/AppInput';
import { Badge } from '@/components/ui/Badge';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { isFirebaseConfigured } from '@/firebase/config';
import { useAppStore } from '@/store/useAppStore';
import { LoginFormValues, loginSchema } from '@/utils/validation';

export default function LoginScreen() {
  const router = useRouter();
  const login = useAppStore((s) => s.login);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitting(true);
    try {
      const profile = await login(values.email, values.password);
      if (profile.role === 'owner') {
        router.replace('/(owner)/dashboard');
      } else {
        router.replace('/(user)/home');
      }
    } catch (err) {
      Alert.alert(
        'Sign In Failed',
        err instanceof Error ? err.message : 'Please check your credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', 'Password@123', { shouldValidate: true });
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable
            onPress={() => router.back()}
            style={styles.backBtn}
            accessibilityLabel="Go back"
          >
            <ArrowLeft size={20} color={Palette.textPrimary} />
          </Pressable>

          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>
            Sign in with your PG Finder email and password.
          </Text>

          <View style={styles.modeBanner}>
            <Badge
              label={
                isFirebaseConfigured
                  ? 'Firebase Auth Connected'
                  : 'Local Sandbox Mode (Demo Ready)'
              }
              tone={isFirebaseConfigured ? 'emerald' : 'info'}
            />
          </View>

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <AppInput
                label="Email Address"
                placeholder="you@example.com"
                autoCapitalize="none"
                keyboardType="email-address"
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.email?.message}
                leftIcon={<Mail size={18} color={Palette.textMuted} />}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <AppInput
                label="Password"
                placeholder="Enter your password"
                secureTextEntry={!showPassword}
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.password?.message}
                leftIcon={<Lock size={18} color={Palette.textMuted} />}
                rightElement={
                  <Pressable onPress={() => setShowPassword((p) => !p)}>
                    {showPassword ? (
                      <EyeOff size={18} color={Palette.textMuted} />
                    ) : (
                      <Eye size={18} color={Palette.textMuted} />
                    )}
                  </Pressable>
                }
              />
            )}
          />

          <AppButton
            title="Sign In"
            onPress={handleSubmit(onSubmit)}
            loading={submitting}
            size="lg"
          />

          {!isFirebaseConfigured ? (
            <AppCard style={styles.demoCard}>
              <Text style={styles.demoTitle}>Quick Demo Credentials</Text>
              <Text style={styles.demoHint}>
                Tap a role below to auto-fill credentials (password: Password@123).
              </Text>
              <View style={styles.demoButtons}>
                <View style={{ flex: 1 }}>
                  <AppButton
                    title="Seeker Demo"
                    variant="secondary"
                    size="sm"
                    onPress={() => fillDemo('seeker@pgfinder.demo')}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <AppButton
                    title="Owner Demo"
                    variant="outline"
                    size="sm"
                    onPress={() => fillDemo('owner@pgfinder.demo')}
                  />
                </View>
              </View>
            </AppCard>
          ) : null}

          <View style={styles.footerLinks}>
            <Text style={styles.footerText}>New to PG Finder?</Text>
            <View style={styles.signupRow}>
              <Pressable onPress={() => router.replace('/(auth)/signup-user')}>
                <Text style={styles.linkText}>User Signup</Text>
              </Pressable>
              <Text style={styles.dot}>•</Text>
              <Pressable onPress={() => router.replace('/(auth)/signup-owner')}>
                <Text style={styles.linkText}>PG Owner Signup</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingBottom: Spacing.xxxl,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    ...Typography.display,
  },
  subtitle: {
    ...Typography.body,
    color: Palette.textSecondary,
    marginTop: 6,
  },
  modeBanner: {
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
  },
  demoCard: {
    marginTop: Spacing.xl,
    backgroundColor: '#FAFCFB',
  },
  demoTitle: {
    ...Typography.h3,
    marginBottom: 4,
  },
  demoHint: {
    ...Typography.caption,
    color: Palette.textSecondary,
    marginBottom: Spacing.md,
  },
  demoButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  footerLinks: {
    marginTop: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  footerText: {
    ...Typography.caption,
    color: Palette.textSecondary,
  },
  signupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forest,
  },
  dot: {
    color: Palette.textMuted,
  },
});
