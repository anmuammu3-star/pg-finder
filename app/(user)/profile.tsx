import { useRouter } from 'expo-router';
import {
  LogOut,
  MapPin,
  Phone,
  SlidersHorizontal,
  Sparkles,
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
import { LocationPickerModal } from '@/components/pg/LocationPickerModal';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppInput } from '@/components/ui/AppInput';
import { Badge } from '@/components/ui/Badge';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { NotificationSettingsSection } from '@/features/notifications/NotificationSettingsSection';
import { isFirebaseConfigured } from '@/firebase/config';
import { useAppStore } from '@/store/useAppStore';
import { formatCurrency } from '@/utils/smartMatch';

export default function UserProfileScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const dailyQuote = useAppStore((s) => s.dailyQuote);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const updateLocation = useAppStore((s) => s.updateLocation);
  const updateNotificationSettings = useAppStore(
    (s) => s.updateNotificationSettings
  );
  const syncWidget = useAppStore((s) => s.syncWidget);
  const logout = useAppStore((s) => s.logout);

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [locationVisible, setLocationVisible] = useState(false);

  if (!user) return null;

  const handleSaveProfile = async () => {
    if (fullName.trim().length < 2) {
      Alert.alert('Invalid Name', 'Please enter at least 2 characters.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        fullName: fullName.trim(),
        phone: phone.trim(),
      });
      Alert.alert('Profile Updated', 'Your personal details have been saved.');
    } catch (err) {
      Alert.alert(
        'Update Failed',
        err instanceof Error ? err.message : 'Unable to save profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out of PG Finder?', [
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

  const prefs = user.preferences;

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Hero */}
        <AppCard style={styles.heroCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitials}>
              {user.fullName.slice(0, 2).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.name}>{user.fullName}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <View style={styles.badges}>
            <Badge label="PG Seeker" tone="emerald" />
            <Badge
              label={isFirebaseConfigured ? 'Firebase Live' : 'Sandbox Mode'}
              tone="neutral"
            />
          </View>
        </AppCard>

        {/* Personal Details */}
        <AppCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Personal Details</Text>
          <AppInput
            label="Full Name"
            value={fullName}
            onChangeText={setFullName}
            leftIcon={<UserIcon size={17} color={Palette.textMuted} />}
          />
          <AppInput
            label="Phone Number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            leftIcon={<Phone size={17} color={Palette.textMuted} />}
          />
          <AppButton
            title="Save Profile Changes"
            onPress={handleSaveProfile}
            loading={saving}
          />
        </AppCard>

        {/* Location & Smart Match Preferences */}
        <AppCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Discovery & Smart Match</Text>
          <View style={styles.infoRow}>
            <MapPin size={16} color={Palette.forest} />
            <Text style={styles.infoText}>
              Location: {user.area}, {user.city}
            </Text>
          </View>
          {prefs ? (
            <View style={styles.infoRow}>
              <Sparkles size={16} color={Palette.forest} />
              <Text style={styles.infoText}>
                Budget {formatCurrency(prefs.budgetMin)}–{formatCurrency(prefs.budgetMax)} • {prefs.preferredGender} • {prefs.acPreference}
              </Text>
            </View>
          ) : null}

          <View style={styles.btnPair}>
            <View style={{ flex: 1 }}>
              <AppButton
                title="Change Location"
                variant="outline"
                size="sm"
                onPress={() => setLocationVisible(true)}
              />
            </View>
            <View style={{ flex: 1 }}>
              <AppButton
                title="Match Criteria"
                variant="secondary"
                size="sm"
                icon={<SlidersHorizontal size={14} color={Palette.forest} />}
                onPress={() => router.push('/preferences')}
              />
            </View>
          </View>
        </AppCard>

        {/* Notifications & Daily Quote Scheduler */}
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

      <LocationPickerModal
        visible={locationVisible}
        currentArea={user.area}
        currentCity={user.city}
        onSelect={updateLocation}
        onClose={() => setLocationVisible(false)}
      />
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
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: Radius.pill,
    backgroundColor: Palette.forest,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  avatarInitials: {
    color: Palette.white,
    fontSize: 24,
    fontWeight: '800',
  },
  name: {
    ...Typography.h1,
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
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  infoText: {
    ...Typography.body,
    color: Palette.textSecondary,
    flex: 1,
  },
  btnPair: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  logoutWrap: {
    marginTop: Spacing.xl,
  },
});
