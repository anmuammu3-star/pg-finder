import { Bell, Clock, Smartphone } from 'lucide-react-native';
import React from 'react';
import { Alert, Platform, StyleSheet, Switch, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { Chip } from '@/components/ui/Chip';
import { Palette, Spacing, Typography } from '@/constants/theme';
import { triggerImmediateQuoteNotification } from '@/services/notificationService';
import { isAndroidWidgetBridgeAvailable } from '@/services/widgetService';
import { DailyQuote, NotificationSettings } from '@/types';
import { formatTime } from '@/utils/formatting';

interface NotificationSettingsSectionProps {
  settings: NotificationSettings;
  quote: DailyQuote;
  onUpdate: (next: NotificationSettings) => Promise<void>;
  onSyncWidget?: () => Promise<void>;
}

const QUOTE_TIME_SLOTS = [
  { hour: 7, minute: 30, label: '7:30 AM' },
  { hour: 8, minute: 30, label: '8:30 AM' },
  { hour: 10, minute: 0, label: '10:00 AM' },
  { hour: 20, minute: 0, label: '8:00 PM' },
];

export function NotificationSettingsSection({
  settings,
  quote,
  onUpdate,
  onSyncWidget,
}: NotificationSettingsSectionProps) {
  const handleSendTestQuote = async () => {
    try {
      await triggerImmediateQuoteNotification(quote);
      Alert.alert('Quote Notification Sent', 'Check your notification shade.');
    } catch {
      Alert.alert(
        'Notification Queued',
        `"${quote.text}" — ${quote.author}`
      );
    }
  };

  const handleWidgetSync = async () => {
    if (onSyncWidget) {
      await onSyncWidget();
    }
    Alert.alert(
      'Home-Screen Widget',
      isAndroidWidgetBridgeAvailable()
        ? 'Android home-screen widget data synced with today’s quote and top PG match.'
        : 'Widget data prepared. Pin "PG Finder Daily & Match" from your Android home screen widgets drawer on an installed APK build.'
    );
  };

  return (
    <AppCard style={styles.card}>
      <View style={styles.sectionHeader}>
        <Bell size={18} color={Palette.forest} />
        <Text style={styles.sectionTitle}>Notifications & Daily Quotes</Text>
      </View>

      <View style={styles.switchRow}>
        <View style={styles.switchTextWrap}>
          <Text style={styles.switchLabel}>New PG Alerts</Text>
          <Text style={styles.switchDesc}>
            Notify immediately when new verified PGs open in your city.
          </Text>
        </View>
        <Switch
          value={settings.newPgAlerts}
          onValueChange={(val) => onUpdate({ ...settings, newPgAlerts: val })}
          trackColor={{ false: Palette.borderStrong, true: Palette.forestMuted }}
          thumbColor={settings.newPgAlerts ? Palette.forest : '#f4f3f4'}
        />
      </View>

      <View style={styles.divider} />

      <View style={styles.switchRow}>
        <View style={styles.switchTextWrap}>
          <Text style={styles.switchLabel}>Daily Motivational Quote</Text>
          <Text style={styles.switchDesc}>
            Scheduled daily at{' '}
            {formatTime(settings.dailyQuoteHour, settings.dailyQuoteMinute)}
          </Text>
        </View>
        <Switch
          value={settings.dailyQuoteEnabled}
          onValueChange={(val) =>
            onUpdate({ ...settings, dailyQuoteEnabled: val })
          }
          trackColor={{ false: Palette.borderStrong, true: Palette.forestMuted }}
          thumbColor={settings.dailyQuoteEnabled ? Palette.forest : '#f4f3f4'}
        />
      </View>

      {settings.dailyQuoteEnabled ? (
        <View style={styles.timeSection}>
          <View style={styles.timeLabelRow}>
            <Clock size={14} color={Palette.textSecondary} />
            <Text style={styles.timeLabel}>Preferred Daily Reminder Time</Text>
          </View>
          <View style={styles.timeChips}>
            {QUOTE_TIME_SLOTS.map((slot) => {
              const selected =
                settings.dailyQuoteHour === slot.hour &&
                settings.dailyQuoteMinute === slot.minute;
              return (
                <Chip
                  key={slot.label}
                  label={slot.label}
                  selected={selected}
                  onPress={() =>
                    onUpdate({
                      ...settings,
                      dailyQuoteHour: slot.hour,
                      dailyQuoteMinute: slot.minute,
                    })
                  }
                />
              );
            })}
          </View>
        </View>
      ) : null}

      <View style={styles.actionRow}>
        <View style={{ flex: 1 }}>
          <AppButton
            title="Test Quote Alert"
            variant="secondary"
            size="sm"
            onPress={handleSendTestQuote}
          />
        </View>
        {Platform.OS === 'android' || onSyncWidget ? (
          <View style={{ flex: 1 }}>
            <AppButton
              title="Sync Widget"
              variant="outline"
              size="sm"
              icon={<Smartphone size={14} color={Palette.forest} />}
              onPress={handleWidgetSync}
            />
          </View>
        ) : null}
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: Spacing.base,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h3,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  switchTextWrap: {
    flex: 1,
  },
  switchLabel: {
    ...Typography.bodyMedium,
  },
  switchDesc: {
    ...Typography.caption,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.border,
    marginVertical: Spacing.md,
  },
  timeSection: {
    marginTop: Spacing.md,
  },
  timeLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: Spacing.sm,
  },
  timeLabel: {
    ...Typography.caption,
    fontWeight: '600',
  },
  timeChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.base,
  },
});
