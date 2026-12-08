import { useRouter } from 'expo-router';
import {
  Building2,
  LogOut,
  MapPin,
  Phone,
  User as UserIcon,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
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
import { NotificationSettingsSection } from '@/features/notifications/NotificationSettingsSection';
import { isFirebaseConfigured } from '@/firebase/config';
import { useAppStore } from '@/store/useAppStore';

export default function OwnerProfileScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const dailyQuote = useAppStore((s) => s.dailyQuote);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const updateNotificationSettings = useAppStore(
    (s) => s.updateNotificationSettings
  );
  const syncWidget = useAppStore((s) => s.syncWidget);
  const logout = useAppStore((s) => s.logout);

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [businessName, setBusinessName] = useState(user?.businessName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || '');
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const handleSave = async () => {
    if (fullName.trim().length < 2 || businessName.trim().length < 2) {
      Alert.alert(
        'Missing Fields',
        'Please enter both your full name and PG brand name.'
      );
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        fullName: fullName.trim(),
        businessName: businessName.trim(),
        phone: phone.trim(),
        city: city.trim(),
      });
      Alert.alert('Profile Saved', 'Owner details updated successfully.');
    } catch (err) {
      Alert.alert(
        'Update Failed',
        err instanceof Error ? err.message : 'Unable to save owner profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Sign out of your PG Owner account?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/welcome');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <AppCard style={styles.heroCard}>
          <View style={styles.avatar}>
            <Building2 size={30} color={Palette.white} />
          </View>
          <Text style={styles.name}>{user.businessName || user.fullName}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <View style={styles.badges}>
            <Badge label="PG Owner" tone="forest" />
            <Badge
              label={isFirebaseConfigured ? 'Firebase Live' : 'Sandbox Mode'}
              tone="neutral"
            />
          </View>
        </AppCard>

        <AppCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Owner & Business Profile</Text>
          <AppInput
            label="Owner Name"
            value={fullName}
            onChangeText={setFullName}
            leftIcon={<UserIcon size={17} color={Palette.textMuted} />}
          />
          <AppInput
            label="Property / Brand Name"
            value={businessName}
            onChangeText={setBusinessName}
            leftIcon={<Building2 size={17} color={Palette.textMuted} />}
          />
          <AppInput
            label="Contact Phone"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            leftIcon={<Phone size={17} color={Palette.textMuted} />}
          />
          <AppInput
            label="Primary City"
            value={city}
            onChangeText={setCity}
            leftIcon={<MapPin size={17} color={Palette.textMuted} />}
          />
          <AppButton
            title="Save Owner Profile"
            loading={saving}
            onPress={handleSave}
          />
        </AppCard>

        <NotificationSettingsSection
          settings={user.notificationSettings}
          quote={dailyQuote}
          onUpdate={updateNotificationSettings}
          onSyncWidget={syncWidget}
        />

        <View style={styles.logoutWrap}>
          <AppButton
            title="Sign Out"
            variant="danger"
            icon={<LogOut size={17} color={Palette.white} />}
            onPress={handleLogout}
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
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
  heroCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: Radius.pill,
    backgroundColor: Palette.forest,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  name: {
    ...Typography.h1,
    textAlign: 'center',
  },
  email: {
    ...Typography.caption,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  badges: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  sectionCard: {
    marginTop: Spacing.base,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.md,
  },
  logoutWrap: {
    marginTop: Spacing.xl,
  },
});
