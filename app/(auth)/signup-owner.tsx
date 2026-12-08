import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react-native';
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
import { AppInput } from '@/components/ui/AppInput';
import { Badge } from '@/components/ui/Badge';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { OwnerSignupFormValues, ownerSignupSchema } from '@/utils/validation';

export default function SignupOwnerScreen() {
  const router = useRouter();
  const signup = useAppStore((s) => s.signup);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<OwnerSignupFormValues>({
    resolver: zodResolver(ownerSignupSchema),
    defaultValues: {
      fullName: '',
      businessName: '',
      email: '',
      phone: '',
      city: 'Bengaluru',
      password: '',
    },
  });

  const onSubmit = async (values: OwnerSignupFormValues) => {
    setSubmitting(true);
    try {
      await signup({
        role: 'owner',
        fullName: values.fullName,
        businessName: values.businessName,
        email: values.email,
        phone: values.phone,
        city: values.city,
        password: values.password,
      });
      router.replace('/(owner)/dashboard');
    } catch (err) {
      Alert.alert(
        'Owner Signup Failed',
        err instanceof Error ? err.message : 'Unable to create owner account.'
      );
    } finally {
      setSubmitting(false);
    }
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
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={20} color={Palette.textPrimary} />
          </Pressable>

          <Badge label="PG Owner Account" tone="forest" />
          <Text style={styles.title}>Partner with PG Finder</Text>
          <Text style={styles.subtitle}>
            Publish verified PG listings, upload room galleries, and view aggregate interest metrics.
          </Text>

          <View style={styles.form}>
            <Controller
              control={control}
              name="fullName"
              render={({ field: { onChange, onBlur, value } }) => (
                <AppInput
                  label="Owner Full Name"
                  placeholder="Vikram Rao"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.fullName?.message}
                  leftIcon={<User size={18} color={Palette.textMuted} />}
                />
              )}
            />

            <Controller
              control={control}
              name="businessName"
              render={({ field: { onChange, onBlur, value } }) => (
                <AppInput
                  label="PG / Property Brand Name"
                  placeholder="Emerald Living Co."
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.businessName?.message}
                  leftIcon={<Building2 size={18} color={Palette.textMuted} />}
                />
              )}
            />

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <AppInput
                  label="Business Email"
                  placeholder="owner@emeraldliving.in"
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
              name="phone"
              render={({ field: { onChange, onBlur, value } }) => (
                <AppInput
                  label="Contact Phone"
                  placeholder="+91 98450 11223"
                  keyboardType="phone-pad"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.phone?.message}
                  leftIcon={<Phone size={18} color={Palette.textMuted} />}
                />
              )}
            />

            <Controller
              control={control}
              name="city"
              render={({ field: { onChange, onBlur, value } }) => (
                <AppInput
                  label="Primary City"
                  placeholder="Bengaluru"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.city?.message}
                  leftIcon={<MapPin size={18} color={Palette.textMuted} />}
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <AppInput
                  label="Password"
                  placeholder="Minimum 6 characters"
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
              title="Create Owner Account"
              onPress={handleSubmit(onSubmit)}
              loading={submitting}
              size="lg"
            />
          </View>

          <Pressable
            onPress={() => router.replace('/(auth)/login')}
            style={styles.loginLink}
          >
            <Text style={styles.loginText}>
              Already registered? <Text style={styles.loginBold}>Sign In</Text>
            </Text>
          </Pressable>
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
    marginTop: Spacing.sm,
  },
  subtitle: {
    ...Typography.body,
    color: Palette.textSecondary,
    marginTop: 6,
  },
  form: {
    marginTop: Spacing.xl,
  },
  loginLink: {
    marginTop: Spacing.xl,
    alignItems: 'center',
  },
  loginText: {
    ...Typography.body,
    color: Palette.textSecondary,
  },
  loginBold: {
    color: Palette.forest,
    fontWeight: '700',
  },
});
