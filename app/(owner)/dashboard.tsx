import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  Building2,
  Eye,
  Heart,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react-native';
import React, { useMemo } from 'react';
import {
  Alert,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { formatRentRange } from '@/utils/formatting';
import { formatCurrency } from '@/utils/smartMatch';

export default function OwnerDashboardScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const ownerPgs = useAppStore((s) => s.ownerPgs);
  const isLoadingPGs = useAppStore((s) => s.isLoadingPGs);
  const refreshOwnerPGs = useAppStore((s) => s.refreshOwnerPGs);
  const editPG = useAppStore((s) => s.editPG);
  const removePG = useAppStore((s) => s.removePG);

  const stats = useMemo(() => {
    const total = ownerPgs.length;
    const active = ownerPgs.filter((p) => p.isActive).length;
    const aggregateFavourites = ownerPgs.reduce(
      (sum, p) => sum + (p.favouriteCount || 0),
      0
    );
    const avgRent =
      total > 0
        ? Math.round(
            ownerPgs.reduce((sum, p) => sum + p.rentMin, 0) / total
          )
        : 0;
    return { total, active, aggregateFavourites, avgRent };
  }, [ownerPgs]);

  const handleDelete = (pgId: string, title: string) => {
    Alert.alert(
      'Delete PG Listing',
      `Permanently delete "${title}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => removePG(pgId),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoadingPGs}
            onRefresh={refreshOwnerPGs}
            tintColor={Palette.forest}
          />
        }
      >
        {/* Top Header */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.brandMicro}>
              {(user?.businessName || 'PG PARTNER').toUpperCase()}
            </Text>
            <Text style={styles.title}>Owner Dashboard</Text>
          </View>
          <AppButton
            title="Add PG"
            size="sm"
            fullWidth={false}
            icon={<Plus size={15} color={Palette.white} />}
            onPress={() => router.push('/(owner)/add-pg')}
          />
        </View>

        {/* KPI Grid */}
        <View style={styles.kpiGrid}>
          <AppCard style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total Listings</Text>
            <Text style={styles.kpiValue}>{stats.total}</Text>
            <Text style={styles.kpiSub}>{stats.active} active now</Text>
          </AppCard>

          <AppCard style={[styles.kpiCard, styles.kpiForest]}>
            <View style={styles.kpiTopRow}>
              <Text style={[styles.kpiLabel, { color: '#CBE7D8' }]}>
                Total Favourites
              </Text>
              <Heart size={15} color="#CBE7D8" />
            </View>
            <Text style={[styles.kpiValue, { color: Palette.white }]}>
              {stats.aggregateFavourites}
            </Text>
            <Text style={[styles.kpiSub, { color: '#B8DFCA' }]}>
              Aggregate count only
            </Text>
          </AppCard>
        </View>

        <AppCard style={styles.avgRentCard}>
          <View style={styles.avgRow}>
            <View>
              <Text style={styles.kpiLabel}>Average Starting Rent</Text>
              <Text style={styles.avgVal}>
                {stats.avgRent > 0 ? `${formatCurrency(stats.avgRent)}/mo` : '—'}
              </Text>
            </View>
            <Badge label="Owner Verified" tone="emerald" />
          </View>
        </AppCard>

        {/* Privacy Assurance Banner */}
        <View style={styles.privacyBanner}>
          <ShieldCheck size={18} color={Palette.forest} />
          <Text style={styles.privacyText}>
            Privacy Guarantee: You can monitor aggregate favourite counts per PG. Seeker names, emails, and phone numbers remain strictly private.
          </Text>
        </View>

        {/* Owner Properties List */}
        <Text style={styles.sectionTitle}>Your PG Properties</Text>

        {ownerPgs.length === 0 ? (
          <EmptyState
            icon={<Building2 size={28} color={Palette.forest} />}
            title="No PG properties yet"
            subtitle="Add your first PG property with photos, sharing options, and rent range to start reaching seekers."
            actionLabel="Add First PG"
            onAction={() => router.push('/(owner)/add-pg')}
          />
        ) : (
          ownerPgs.map((pg) => (
            <AppCard key={pg.id} style={styles.pgCard} padded={false}>
              <View style={styles.pgTop}>
                <Image
                  source={{ uri: pg.photos[0] }}
                  style={styles.pgThumb}
                  contentFit="cover"
                />
                <View style={styles.pgInfo}>
                  <View style={styles.pgBadges}>
                    <Badge label={pg.gender} tone="emerald" />
                    <Badge
                      label={pg.isActive ? 'Live' : 'Paused'}
                      tone={pg.isActive ? 'forest' : 'neutral'}
                    />
                  </View>
                  <Text style={styles.pgTitle} numberOfLines={1}>
                    {pg.title}
                  </Text>
                  <Text style={styles.pgLoc} numberOfLines={1}>
                    {pg.area}, {pg.city}
                  </Text>
                  <Text style={styles.pgRent}>
                    {formatRentRange(pg.rentMin, pg.rentMax)}
                  </Text>
                </View>
              </View>

              <View style={styles.pgStatsBar}>
                <View style={styles.favCountPill}>
                  <Heart size={14} color={Palette.forest} fill={Palette.forest} />
                  <Text style={styles.favCountText}>
                    {pg.favouriteCount} {pg.favouriteCount === 1 ? 'favourite' : 'favourites'} (count only)
                  </Text>
                </View>
                <View style={styles.switchWrap}>
                  <Text style={styles.statusWord}>
                    {pg.isActive ? 'Active' : 'Paused'}
                  </Text>
                  <Switch
                    value={pg.isActive}
                    onValueChange={(val) => {
                      void editPG(pg.id, { isActive: val });
                    }}
                    trackColor={{
                      false: Palette.borderStrong,
                      true: Palette.forestMuted,
                    }}
                    thumbColor={pg.isActive ? Palette.forest : '#f4f3f4'}
                  />
                </View>
              </View>

              <View style={styles.pgActions}>
                <Pressable
                  onPress={() => router.push(`/pg/${pg.id}`)}
                  style={styles.actionBtn}
                >
                  <Eye size={15} color={Palette.textSecondary} />
                  <Text style={styles.actionText}>Preview</Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push(`/(owner)/edit-pg/${pg.id}`)}
                  style={styles.actionBtn}
                >
                  <Pencil size={15} color={Palette.forest} />
                  <Text style={[styles.actionText, { color: Palette.forest }]}>
                    Edit
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => handleDelete(pg.id, pg.title)}
                  style={styles.actionBtn}
                >
                  <Trash2 size={15} color={Palette.danger} />
                  <Text style={[styles.actionText, { color: Palette.danger }]}>
                    Delete
                  </Text>
                </Pressable>
              </View>
            </AppCard>
          ))
        )}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.base,
  },
  brandMicro: {
    ...Typography.micro,
    color: Palette.forest,
  },
  title: {
    ...Typography.h1,
  },
  kpiGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  kpiCard: {
    flex: 1,
  },
  kpiForest: {
    backgroundColor: Palette.forest,
    borderColor: Palette.forest,
  },
  kpiTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kpiLabel: {
    ...Typography.caption,
    color: Palette.textSecondary,
    fontWeight: '600',
  },
  kpiValue: {
    fontSize: 28,
    fontWeight: '800',
    color: Palette.textPrimary,
    marginTop: 6,
  },
  kpiSub: {
    fontSize: 12,
    color: Palette.textMuted,
    marginTop: 2,
  },
  avgRentCard: {
    marginTop: Spacing.md,
  },
  avgRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avgVal: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.forest,
    marginTop: 2,
  },
  privacyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Palette.forestTint,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.forestMuted,
    padding: Spacing.md,
    marginTop: Spacing.base,
  },
  privacyText: {
    flex: 1,
    fontSize: 12,
    color: Palette.forestDark,
    lineHeight: 17,
  },
  sectionTitle: {
    ...Typography.h2,
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  pgCard: {
    marginBottom: Spacing.base,
    overflow: 'hidden',
  },
  pgTop: {
    flexDirection: 'row',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  pgThumb: {
    width: 96,
    height: 96,
    borderRadius: Radius.md,
    backgroundColor: Palette.surfaceSecondary,
  },
  pgInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  pgBadges: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  pgTitle: {
    ...Typography.h3,
    marginTop: 4,
  },
  pgLoc: {
    ...Typography.caption,
    color: Palette.textSecondary,
  },
  pgRent: {
    fontSize: 15,
    fontWeight: '800',
    color: Palette.forest,
    marginTop: 4,
  },
  pgStatsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: '#F8FBFA',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Palette.border,
  },
  favCountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  favCountText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.forest,
  },
  switchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusWord: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  pgActions: {
    flexDirection: 'row',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 12,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
});
