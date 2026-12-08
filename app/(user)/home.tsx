import { useRouter } from 'expo-router';
import {
  Bell,
  ChevronDown,
  GitCompareArrows,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { DailyQuoteCard } from '@/components/pg/DailyQuoteCard';
import { LocationPickerModal } from '@/components/pg/LocationPickerModal';
import { NotificationsModal } from '@/components/pg/NotificationsModal';
import { PGCard } from '@/components/pg/PGCard';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { LOCATION_PRESETS } from '@/constants/options';
import { Palette, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { enrichAndFilterPGs } from '@/features/user/pgFilterUtils';
import { triggerImmediateQuoteNotification } from '@/services/notificationService';
import { useAppStore } from '@/store/useAppStore';
import { GenderType } from '@/types';
import { DEFAULT_USER_PREFERENCES } from '@/utils/smartMatch';

export default function UserHomeScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const pgs = useAppStore((s) => s.pgs);
  const favouriteIds = useAppStore((s) => s.favouriteIds);
  const compareIds = useAppStore((s) => s.compareIds);
  const dailyQuote = useAppStore((s) => s.dailyQuote);
  const notifications = useAppStore((s) => s.notifications);
  const isLoadingPGs = useAppStore((s) => s.isLoadingPGs);

  const refreshPGs = useAppStore((s) => s.refreshPGs);
  const toggleFavourite = useAppStore((s) => s.toggleFavourite);
  const toggleCompare = useAppStore((s) => s.toggleCompare);
  const updateLocation = useAppStore((s) => s.updateLocation);
  const cycleQuote = useAppStore((s) => s.cycleQuote);
  const markNotificationsRead = useAppStore((s) => s.markNotificationsRead);
  const setFilters = useAppStore((s) => s.setFilters);

  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [notifModalVisible, setNotifModalVisible] = useState(false);
  const [quickGender, setQuickGender] = useState<GenderType | 'All'>('All');

  const coords = user?.coordinates || LOCATION_PRESETS[0].coordinates;
  const city = user?.city || LOCATION_PRESETS[0].city;
  const area = user?.area || LOCATION_PRESETS[0].area;
  const prefs = user?.preferences || DEFAULT_USER_PREFERENCES;

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const smartRanked = useMemo(
    () =>
      enrichAndFilterPGs(
        pgs,
        {
          searchQuery: '',
          gender: 'All',
          acType: 'All',
          foodPreference: 'All',
          sharingTypes: [],
          budgetMax: 25000,
          facilities: [],
          sortBy: 'match',
        },
        coords,
        city,
        prefs
      ),
    [pgs, coords, city, prefs]
  );

  const nearbyFiltered = useMemo(
    () =>
      enrichAndFilterPGs(
        pgs,
        {
          searchQuery: '',
          gender: quickGender,
          acType: 'All',
          foodPreference: 'All',
          sharingTypes: [],
          budgetMax: 25000,
          facilities: [],
          sortBy: 'distance',
        },
        coords,
        city,
        prefs
      ),
    [pgs, quickGender, coords, city, prefs]
  );

  const handleComparePress = (pgId: string) => {
    const res = toggleCompare(pgId);
    if (res.limitReached) {
      Alert.alert(
        'Compare Limit Reached',
        'You can compare up to 3 PGs at once. Remove one in the Compare tab first.'
      );
    }
  };

  const handleTestQuoteNotif = async () => {
    try {
      await triggerImmediateQuoteNotification(dailyQuote);
      Alert.alert('Quote Sent', 'Daily motivational quote notification triggered.');
    } catch {
      Alert.alert('Daily Quote', `"${dailyQuote.text}" — ${dailyQuote.author}`);
    }
  };

  const firstName = user?.fullName.split(' ')[0] || 'Explorer';

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoadingPGs}
            onRefresh={refreshPGs}
            tintColor={Palette.forest}
          />
        }
      >
        {/* Top Bar: Location & Notifications */}
        <View style={styles.topHeader}>
          <Pressable
            onPress={() => setLocationModalVisible(true)}
            style={styles.locationBtn}
            accessibilityLabel="Change current location"
          >
            <View style={styles.pinBadge}>
              <MapPin size={16} color={Palette.white} />
            </View>
            <View>
              <Text style={styles.locationMicro}>CURRENT LOCATION</Text>
              <View style={styles.locationTitleRow}>
                <Text style={styles.locationText} numberOfLines={1}>
                  {area}, {city}
                </Text>
                <ChevronDown size={15} color={Palette.forest} />
              </View>
            </View>
          </Pressable>

          <Pressable
            onPress={() => setNotifModalVisible(true)}
            style={styles.bellBtn}
            accessibilityLabel="Open notifications"
          >
            <Bell size={20} color={Palette.textPrimary} />
            {unreadCount > 0 ? (
              <View style={styles.bellDot}>
                <Text style={styles.bellDotText}>{unreadCount}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>

        {/* Greeting */}
        <View style={styles.greetingBlock}>
          <Text style={styles.greeting}>Hello, {firstName}</Text>
          <Text style={styles.greetingSub}>
            Ready to find a quiet, well-connected PG today?
          </Text>
        </View>

        {/* Search Shortcut Bar */}
        <Pressable
          onPress={() => router.push('/(user)/explore')}
          style={[styles.searchShortcut, Shadows.subtle]}
        >
          <Search size={18} color={Palette.textMuted} />
          <Text style={styles.searchPlaceholder}>
            Search PG name, locality, or metro hub...
          </Text>
          <Pressable
            onPress={() => router.push('/preferences')}
            style={styles.prefPill}
          >
            <SlidersHorizontal size={14} color={Palette.forest} />
            <Text style={styles.prefPillText}>Match</Text>
          </Pressable>
        </Pressable>

        {/* Daily Motivational Quote */}
        <DailyQuoteCard
          quote={dailyQuote}
          onRefresh={cycleQuote}
          onTestNotification={handleTestQuoteNotif}
        />

        {/* Compare Banner when active */}
        {compareIds.length > 0 ? (
          <Pressable
            onPress={() => router.push('/(user)/compare')}
            style={styles.compareBanner}
          >
            <View style={styles.compareLeft}>
              <GitCompareArrows size={18} color={Palette.forest} />
              <Text style={styles.compareText}>
                {compareIds.length} {compareIds.length === 1 ? 'PG' : 'PGs'} queued for comparison
              </Text>
            </View>
            <Text style={styles.compareAction}>Compare Now →</Text>
          </Pressable>
        ) : null}

        {/* Smart PG Match Section */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Sparkles size={18} color={Palette.forest} />
            <Text style={styles.sectionTitle}>Smart PG Matches</Text>
          </View>
          <Pressable onPress={() => router.push('/preferences')}>
            <Text style={styles.sectionLink}>Tune Criteria</Text>
          </Pressable>
        </View>

        {isLoadingPGs && pgs.length === 0 ? (
          <ActivityIndicator
            size="large"
            color={Palette.forest}
            style={{ marginVertical: Spacing.xl }}
          />
        ) : smartRanked.length > 0 ? (
          <FlatList
            data={smartRanked.slice(0, 5)}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => `smart-${item.pg.id}`}
            renderItem={({ item }) => (
              <PGCard
                compact
                pg={item.pg}
                match={item.match}
                distanceKm={item.distanceKm}
                isFavourite={favouriteIds.includes(item.pg.id)}
                isCompared={compareIds.includes(item.pg.id)}
                onPress={() => router.push(`/pg/${item.pg.id}`)}
                onToggleFavourite={() => toggleFavourite(item.pg.id)}
                onToggleCompare={() => handleComparePress(item.pg.id)}
              />
            )}
          />
        ) : (
          <EmptyState
            icon={<Sparkles size={28} color={Palette.forest} />}
            title="No PGs found yet"
            subtitle="Pull down to refresh listings or adjust your preferences."
          />
        )}

        {/* Nearby PGs Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Nearby Stays</Text>
          <Pressable
            onPress={() => {
              setFilters({ sortBy: 'distance' });
              router.push('/(user)/explore');
            }}
          >
            <Text style={styles.sectionLink}>View Map & All</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {(['All', 'Boys', 'Girls', 'Unisex'] as const).map((g) => (
            <Chip
              key={g}
              label={g === 'All' ? 'All PGs' : g}
              selected={quickGender === g}
              onPress={() => setQuickGender(g)}
            />
          ))}
        </ScrollView>

        {nearbyFiltered.map((item) => (
          <PGCard
            key={item.pg.id}
            pg={item.pg}
            match={item.match}
            distanceKm={item.distanceKm}
            isFavourite={favouriteIds.includes(item.pg.id)}
            isCompared={compareIds.includes(item.pg.id)}
            onPress={() => router.push(`/pg/${item.pg.id}`)}
            onToggleFavourite={() => toggleFavourite(item.pg.id)}
            onToggleCompare={() => handleComparePress(item.pg.id)}
          />
        ))}
      </ScrollView>

      <LocationPickerModal
        visible={locationModalVisible}
        currentArea={area}
        currentCity={city}
        onSelect={updateLocation}
        onClose={() => setLocationModalVisible(false)}
      />

      <NotificationsModal
        visible={notifModalVisible}
        notifications={notifications}
        onMarkAllRead={markNotificationsRead}
        onPressItem={(item) => {
          setNotifModalVisible(false);
          if (item.pgId) {
            router.push(`/pg/${item.pgId}`);
          }
        }}
        onClose={() => setNotifModalVisible(false)}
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
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.base,
  },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  pinBadge: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: Palette.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationMicro: {
    ...Typography.micro,
    fontSize: 10,
  },
  locationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.textPrimary,
    maxWidth: 210,
  },
  bellBtn: {
    width: 42,
    height: 42,
    borderRadius: Radius.pill,
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bellDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: Palette.forest,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  bellDotText: {
    color: Palette.white,
    fontSize: 10,
    fontWeight: '700',
  },
  greetingBlock: {
    marginBottom: Spacing.md,
  },
  greeting: {
    ...Typography.display,
    fontSize: 26,
  },
  greetingSub: {
    ...Typography.body,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  searchShortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Palette.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    marginBottom: Spacing.base,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 14,
    color: Palette.textMuted,
  },
  prefPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.forestTint,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  prefPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.forest,
  },
  compareBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.forestTint,
    borderWidth: 1,
    borderColor: Palette.forestMuted,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 11,
    marginTop: Spacing.base,
  },
  compareLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  compareText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.forest,
  },
  compareAction: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forest,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    ...Typography.h2,
  },
  sectionLink: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forest,
  },
  chipRow: {
    gap: Spacing.sm,
    paddingBottom: Spacing.md,
  },
});
