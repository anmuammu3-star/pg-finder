import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  Check,
  GitCompareArrows,
  Minus,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react-native';
import React, { useMemo } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { FACILITY_OPTIONS, LOCATION_PRESETS } from '@/constants/options';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { formatRentRange } from '@/utils/formatting';
import {
  calculateDistanceKm,
  computeSmartMatch,
  DEFAULT_USER_PREFERENCES,
  formatCurrency,
} from '@/utils/smartMatch';

export default function ComparePGsScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const pgs = useAppStore((s) => s.pgs);
  const compareIds = useAppStore((s) => s.compareIds);
  const toggleCompare = useAppStore((s) => s.toggleCompare);
  const clearCompare = useAppStore((s) => s.clearCompare);

  const coords = user?.coordinates || LOCATION_PRESETS[0].coordinates;
  const city = user?.city || LOCATION_PRESETS[0].city;
  const prefs = user?.preferences || DEFAULT_USER_PREFERENCES;

  const selectedPGs = useMemo(
    () =>
      pgs
        .filter((pg) => compareIds.includes(pg.id))
        .map((pg) => ({
          pg,
          distanceKm: calculateDistanceKm(coords, pg.coordinates),
          match: computeSmartMatch(pg, coords, city, prefs),
        })),
    [pgs, compareIds, coords, city, prefs]
  );

  const availableSuggestions = useMemo(
    () => pgs.filter((pg) => !compareIds.includes(pg.id)).slice(0, 4),
    [pgs, compareIds]
  );

  const colWidth = selectedPGs.length === 3 ? 135 : 165;

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Compare PGs</Text>
          <Text style={styles.subtitle}>
            Side-by-side decision matrix ({selectedPGs.length}/3 selected)
          </Text>
        </View>
        {selectedPGs.length > 0 ? (
          <Pressable onPress={clearCompare} style={styles.clearBtn}>
            <Trash2 size={15} color={Palette.danger} />
            <Text style={styles.clearText}>Clear</Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {selectedPGs.length === 0 ? (
          <EmptyState
            icon={<GitCompareArrows size={28} color={Palette.forest} />}
            title="Select PGs to compare"
            subtitle="Tap the compare icon on any 2 or 3 PG cards, or add properties below to see rent, facilities, and Smart Match scores side by side."
            actionLabel="Browse PGs"
            onAction={() => router.push('/(user)/explore')}
          />
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.tableCard}>
              {/* Property Header Row */}
              <View style={styles.row}>
                <View style={styles.labelCol}>
                  <Text style={styles.rowHeaderLabel}>Property</Text>
                </View>
                {selectedPGs.map(({ pg }) => (
                  <View key={pg.id} style={[styles.valueCol, { width: colWidth }]}>
                    <Pressable
                      onPress={() => toggleCompare(pg.id)}
                      style={styles.removeChip}
                    >
                      <X size={13} color={Palette.textSecondary} />
                    </Pressable>
                    <Pressable onPress={() => router.push(`/pg/${pg.id}`)}>
                      <Image
                        source={{ uri: pg.photos[0] }}
                        style={styles.thumb}
                        contentFit="cover"
                      />
                      <Text style={styles.pgTitle} numberOfLines={2}>
                        {pg.title}
                      </Text>
                      <Text style={styles.pgArea} numberOfLines={1}>
                        {pg.area}
                      </Text>
                    </Pressable>
                  </View>
                ))}
              </View>

              {/* Smart Match Row */}
              <View style={[styles.row, styles.altRow]}>
                <View style={styles.labelCol}>
                  <Text style={styles.rowLabel}>Smart Match</Text>
                </View>
                {selectedPGs.map(({ pg, match }) => (
                  <View key={pg.id} style={[styles.valueCol, { width: colWidth }]}>
                    <View style={styles.matchBadge}>
                      <Sparkles size={12} color={Palette.white} />
                      <Text style={styles.matchText}>{match.totalScore}%</Text>
                    </View>
                    <Text style={styles.smallNote}>{match.tier}</Text>
                  </View>
                ))}
              </View>

              {/* Rent Range */}
              <View style={styles.row}>
                <View style={styles.labelCol}>
                  <Text style={styles.rowLabel}>Monthly Rent</Text>
                </View>
                {selectedPGs.map(({ pg }) => (
                  <View key={pg.id} style={[styles.valueCol, { width: colWidth }]}>
                    <Text style={styles.boldValue}>
                      {formatRentRange(pg.rentMin, pg.rentMax)}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Deposit */}
              <View style={[styles.row, styles.altRow]}>
                <View style={styles.labelCol}>
                  <Text style={styles.rowLabel}>Security Deposit</Text>
                </View>
                {selectedPGs.map(({ pg }) => (
                  <View key={pg.id} style={[styles.valueCol, { width: colWidth }]}>
                    <Text style={styles.cellValue}>
                      {formatCurrency(pg.securityDeposit)}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Distance */}
              <View style={styles.row}>
                <View style={styles.labelCol}>
                  <Text style={styles.rowLabel}>Distance</Text>
                </View>
                {selectedPGs.map(({ pg, distanceKm }) => (
                  <View key={pg.id} style={[styles.valueCol, { width: colWidth }]}>
                    <Text style={styles.cellValue}>{distanceKm} km</Text>
                  </View>
                ))}
              </View>

              {/* Gender / AC / Food */}
              <View style={[styles.row, styles.altRow]}>
                <View style={styles.labelCol}>
                  <Text style={styles.rowLabel}>Gender</Text>
                </View>
                {selectedPGs.map(({ pg }) => (
                  <View key={pg.id} style={[styles.valueCol, { width: colWidth }]}>
                    <Text style={styles.cellValue}>{pg.gender}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.row}>
                <View style={styles.labelCol}>
                  <Text style={styles.rowLabel}>AC / Cooling</Text>
                </View>
                {selectedPGs.map(({ pg }) => (
                  <View key={pg.id} style={[styles.valueCol, { width: colWidth }]}>
                    <Text style={styles.cellValue}>{pg.acType}</Text>
                  </View>
                ))}
              </View>

              <View style={[styles.row, styles.altRow]}>
                <View style={styles.labelCol}>
                  <Text style={styles.rowLabel}>Food Plan</Text>
                </View>
                {selectedPGs.map(({ pg }) => (
                  <View key={pg.id} style={[styles.valueCol, { width: colWidth }]}>
                    <Text style={styles.cellValue}>{pg.foodPreference}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.row}>
                <View style={styles.labelCol}>
                  <Text style={styles.rowLabel}>Sharing Types</Text>
                </View>
                {selectedPGs.map(({ pg }) => (
                  <View key={pg.id} style={[styles.valueCol, { width: colWidth }]}>
                    <Text style={styles.cellValue}>
                      {pg.sharingTypes.join(', ')}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={[styles.row, styles.altRow]}>
                <View style={styles.labelCol}>
                  <Text style={styles.rowLabel}>Notice Period</Text>
                </View>
                {selectedPGs.map(({ pg }) => (
                  <View key={pg.id} style={[styles.valueCol, { width: colWidth }]}>
                    <Text style={styles.cellValue}>{pg.noticePeriodDays} days</Text>
                  </View>
                ))}
              </View>

              {/* Facilities Matrix */}
              {FACILITY_OPTIONS.slice(0, 8).map((fac, idx) => (
                <View
                  key={fac.key}
                  style={[styles.row, idx % 2 === 0 ? undefined : styles.altRow]}
                >
                  <View style={styles.labelCol}>
                    <Text style={styles.rowLabel}>{fac.key}</Text>
                  </View>
                  {selectedPGs.map(({ pg }) => {
                    const has = pg.facilities.includes(fac.key);
                    return (
                      <View
                        key={pg.id}
                        style={[styles.valueCol, { width: colWidth }]}
                      >
                        {has ? (
                          <Check size={17} color={Palette.emerald} />
                        ) : (
                          <Minus size={16} color={Palette.textMuted} />
                        )}
                      </View>
                    );
                  })}
                </View>
              ))}
            </View>
          </ScrollView>
        )}

        {/* Quick Add Section when fewer than 3 selected */}
        {selectedPGs.length < 3 && availableSuggestions.length > 0 ? (
          <AppCard style={styles.quickAddCard}>
            <Text style={styles.quickAddTitle}>
              {selectedPGs.length === 0
                ? 'Quick-Add PGs to Compare'
                : 'Add Another PG to Compare'}
            </Text>
            <View style={styles.quickAddList}>
              {availableSuggestions.map((pg) => (
                <View key={pg.id} style={styles.quickRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.quickName} numberOfLines={1}>
                      {pg.title}
                    </Text>
                    <Text style={styles.quickMeta}>
                      {pg.area} • {formatCurrency(pg.rentMin)}/mo
                    </Text>
                  </View>
                  <AppButton
                    title="Add"
                    size="sm"
                    fullWidth={false}
                    variant="secondary"
                    icon={<Plus size={14} color={Palette.forest} />}
                    onPress={() => toggleCompare(pg.id)}
                  />
                </View>
              ))}
            </View>
          </AppCard>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  header: {
    backgroundColor: Palette.white,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    ...Typography.h1,
  },
  subtitle: {
    ...Typography.caption,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Palette.dangerTint,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  clearText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.danger,
  },
  scroll: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
  tableCard: {
    backgroundColor: Palette.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  altRow: {
    backgroundColor: '#F9FBFA',
  },
  labelCol: {
    width: 118,
    padding: Spacing.md,
    borderRightWidth: 1,
    borderRightColor: Palette.border,
  },
  valueCol: {
    padding: Spacing.md,
    alignItems: 'flex-start',
    position: 'relative',
  },
  rowHeaderLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.textMuted,
    textTransform: 'uppercase',
  },
  rowLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  removeChip: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Palette.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumb: {
    width: '100%',
    height: 76,
    borderRadius: Radius.sm,
    marginBottom: 6,
  },
  pgTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.textPrimary,
  },
  pgArea: {
    fontSize: 11,
    color: Palette.textMuted,
    marginTop: 2,
  },
  matchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.forest,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  matchText: {
    color: Palette.white,
    fontSize: 12,
    fontWeight: '700',
  },
  smallNote: {
    fontSize: 11,
    color: Palette.textMuted,
    marginTop: 4,
  },
  boldValue: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forest,
  },
  cellValue: {
    fontSize: 13,
    color: Palette.textPrimary,
    fontWeight: '500',
  },
  quickAddCard: {
    marginTop: Spacing.lg,
  },
  quickAddTitle: {
    ...Typography.h3,
    marginBottom: Spacing.md,
  },
  quickAddList: {
    gap: Spacing.md,
  },
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  quickName: {
    ...Typography.bodyMedium,
  },
  quickMeta: {
    ...Typography.caption,
    color: Palette.textMuted,
  },
});
