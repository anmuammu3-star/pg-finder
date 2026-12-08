import { CheckCircle2, Info, SlidersHorizontal, Sparkles } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppCard } from '@/components/ui/AppCard';
import { Badge } from '@/components/ui/Badge';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { SmartMatchResult } from '@/types';

interface SmartMatchBreakdownCardProps {
  match: SmartMatchResult;
  onTunePreferences?: () => void;
}

export function SmartMatchBreakdownCard({
  match,
  onTunePreferences,
}: SmartMatchBreakdownCardProps) {
  return (
    <AppCard style={styles.card}>
      <View style={styles.header}>
        <View style={styles.scoreBadge}>
          <Sparkles size={16} color={Palette.white} />
          <Text style={styles.scoreNum}>{match.totalScore}%</Text>
        </View>
        <View style={styles.headerText}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Smart PG Match</Text>
            <Badge label={match.tier} tone="emerald" />
          </View>
          <Text style={styles.summary}>{match.summary}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.criteriaList}>
        {match.criteria.map((item) => {
          const pct = Math.round((item.score / item.maxScore) * 100);
          return (
            <View key={item.key} style={styles.criterion}>
              <View style={styles.criterionTop}>
                <View style={styles.criterionTitleRow}>
                  {item.matched ? (
                    <CheckCircle2 size={15} color={Palette.emerald} />
                  ) : (
                    <Info size={15} color={Palette.gold} />
                  )}
                  <Text style={styles.criterionLabel}>{item.label}</Text>
                </View>
                <Text style={styles.criterionPts}>
                  {item.score}/{item.maxScore}
                </Text>
              </View>
              <View style={styles.barBg}>
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${pct}%`,
                      backgroundColor: item.matched ? Palette.forest : Palette.gold,
                    },
                  ]}
                />
              </View>
              <Text style={styles.criterionExplain}>{item.explanation}</Text>
            </View>
          );
        })}
      </View>

      {onTunePreferences ? (
        <Pressable
          onPress={onTunePreferences}
          style={({ pressed }) => [styles.tuneBtn, pressed && { opacity: 0.8 }]}
        >
          <SlidersHorizontal size={15} color={Palette.forest} />
          <Text style={styles.tuneText}>Adjust My Match Preferences</Text>
        </Pressable>
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    borderColor: Palette.forestMuted,
    backgroundColor: '#FAFCFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  scoreBadge: {
    width: 64,
    height: 64,
    borderRadius: Radius.lg,
    backgroundColor: Palette.forest,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  scoreNum: {
    color: Palette.white,
    fontSize: 18,
    fontWeight: '800',
  },
  headerText: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  title: {
    ...Typography.h3,
  },
  summary: {
    ...Typography.caption,
    color: Palette.textSecondary,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.border,
    marginVertical: Spacing.base,
  },
  criteriaList: {
    gap: Spacing.md,
  },
  criterion: {
    gap: 5,
  },
  criterionTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  criterionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  criterionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.textPrimary,
  },
  criterionPts: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.forest,
  },
  barBg: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Palette.surfaceSecondary,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  criterionExplain: {
    fontSize: 12,
    color: Palette.textSecondary,
    lineHeight: 17,
  },
  tuneBtn: {
    marginTop: Spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: Radius.md,
    backgroundColor: Palette.forestTint,
  },
  tuneText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.forest,
  },
});
