import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Palette, Radius, Spacing } from '@/constants/theme';

type BadgeTone = 'forest' | 'emerald' | 'gold' | 'neutral' | 'danger' | 'info';

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

const TONE_COLORS: Record<BadgeTone, { bg: string; fg: string; border: string }> = {
  forest: { bg: Palette.forest, fg: Palette.white, border: Palette.forest },
  emerald: { bg: Palette.forestTint, fg: Palette.forest, border: Palette.forestMuted },
  gold: { bg: Palette.goldTint, fg: Palette.gold, border: '#F0D7A7' },
  neutral: { bg: Palette.surfaceSecondary, fg: Palette.textSecondary, border: Palette.border },
  danger: { bg: Palette.dangerTint, fg: Palette.danger, border: '#F6C4C4' },
  info: { bg: Palette.infoTint, fg: Palette.info, border: '#BBDDF2' },
};

export function Badge({ label, tone = 'emerald', icon, style }: BadgeProps) {
  const colors = TONE_COLORS[tone];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: colors.bg, borderColor: colors.border },
        style,
      ]}
    >
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <Text style={[styles.text, { color: colors.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
});
