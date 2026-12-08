import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  CheckCircle2,
  GitCompareArrows,
  Heart,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  Utensils,
  Wind,
} from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { MapErrorBoundary } from '@/components/pg/MapErrorBoundary';
import { SmartMatchBreakdownCard } from '@/components/pg/SmartMatchBreakdownCard';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { PhotoGallery } from '@/components/ui/PhotoGallery';
import { LOCATION_PRESETS } from '@/constants/options';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { fetchPGById } from '@/services/pgService';
import { useAppStore } from '@/store/useAppStore';
import { PGListing } from '@/types';
import { formatRentRange } from '@/utils/formatting';
import {
  calculateDistanceKm,
  computeSmartMatch,
  DEFAULT_USER_PREFERENCES,
  formatCurrency,
} from '@/utils/smartMatch';

export default function PGDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const pgs = useAppStore((s) => s.pgs);
  const ownerPgs = useAppStore((s) => s.ownerPgs);
  const favouriteIds = useAppStore((s) => s.favouriteIds);
  const compareIds = useAppStore((s) => s.compareIds);
  const toggleFavourite = useAppStore((s) => s.toggleFavourite);
  const toggleCompare = useAppStore((s) => s.toggleCompare);

  const cached = useMemo(
    () => pgs.find((p) => p.id === id) || ownerPgs.find((p) => p.id === id) || null,
    [pgs, ownerPgs, id]
  );

  const [pg, setPg] = useState<PGListing | null>(cached);
  const [loading, setLoading] = useState(!cached);

  useEffect(() => {
    if (cached) {
      setPg(cached);
      setLoading(false);
      return;
    }
    if (!id) return;
    fetchPGById(id)
      .then((res) => setPg(res))
      .finally(() => setLoading(false));
  }, [id, cached]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Palette.forest} />
      </View>
    );
  }

  if (!pg) {
    return (
      <SafeAreaView style={styles.root}>
        <EmptyState
          icon={<MapPin size={28} color={Palette.forest} />}
          title="PG listing unavailable"
          subtitle="This property may have been paused or removed by the owner."
          actionLabel="Go Back"
          onAction={() => router.back()}
        />
      </SafeAreaView>
    );
  }

  const coords = user?.coordinates || LOCATION_PRESETS[0].coordinates;
  const city = user?.city || LOCATION_PRESETS[0].city;
  const prefs = user?.preferences || DEFAULT_USER_PREFERENCES;

  const distanceKm = calculateDistanceKm(coords, pg.coordinates);
  const match = computeSmartMatch(pg, coords, city, prefs);
  const isFav = favouriteIds.includes(pg.id);
  const isCompared = compareIds.includes(pg.id);
  const isSeeker = user?.role !== 'owner';
  const hasGoogleMapsKey = Boolean(
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY?.trim()
  );

  const handleOpenDirections = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${pg.coordinates.latitude},${pg.coordinates.longitude}`;
    Linking.openURL(url).catch(() =>
      Alert.alert('Maps Unavailable', 'Could not open external maps app.')
    );
  };

  const handleContactOwner = () => {
    const phone = pg.ownerContactPhone.replace(/\s+/g, '');
    Alert.alert(
      `Contact ${pg.ownerDisplayName}`,
      `Call ${pg.ownerContactPhone} to schedule a property visit?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Call Now',
          onPress: () => {
            Linking.openURL(`tel:${phone}`).catch(() =>
              Alert.alert('Phone', `Call ${pg.ownerContactPhone}`)
            );
          },
        },
      ]
    );
  };

  const handleToggleCompare = () => {
    const res = toggleCompare(pg.id);
    if (res.limitReached) {
      Alert.alert(
        'Compare Limit Reached',
        'You can compare up to 3 PGs at once.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <Stack.Screen options={{ title: pg.title }} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Multiple Photo Gallery */}
        <PhotoGallery photos={pg.photos} />

        <View style={styles.body}>
          {/* Header Info */}
          <View style={styles.badgeRow}>
            <Badge label={pg.gender} tone="forest" />
            <Badge label={pg.acType} tone="emerald" />
            <Badge label={`Food: ${pg.foodPreference}`} tone="gold" />
          </View>

          <Text style={styles.title}>{pg.title}</Text>
          <View style={styles.addressRow}>
            <MapPin size={15} color={Palette.forest} />
            <Text style={styles.addressText}>
              {pg.address}, {pg.area}, {pg.city} ({distanceKm} km away)
            </Text>
          </View>

          {/* Rent Highlight */}
          <AppCard style={styles.rentCard}>
            <View style={styles.rentTop}>
              <View>
                <Text style={styles.rentMicro}>MONTHLY RENT RANGE</Text>
                <Text style={styles.rentMain}>
                  {formatRentRange(pg.rentMin, pg.rentMax)}
                </Text>
              </View>
              <View style={styles.depositBox}>
                <Text style={styles.rentMicro}>DEPOSIT</Text>
                <Text style={styles.depositVal}>
                  {formatCurrency(pg.securityDeposit)}
                </Text>
              </View>
            </View>
            <View style={styles.quickSpecs}>
              <View style={styles.specChip}>
                <Wind size={14} color={Palette.forest} />
                <Text style={styles.specText}>{pg.acType} Rooms</Text>
              </View>
              <View style={styles.specChip}>
                <Utensils size={14} color={Palette.forest} />
                <Text style={styles.specText}>{pg.foodPreference}</Text>
              </View>
              <View style={styles.specChip}>
                <ShieldCheck size={14} color={Palette.forest} />
                <Text style={styles.specText}>{pg.noticePeriodDays}d Notice</Text>
              </View>
            </View>
          </AppCard>

          {/* Creative Feature: Smart PG Match Explanation */}
          {isSeeker ? (
            <View style={styles.section}>
              <SmartMatchBreakdownCard
                match={match}
                onTunePreferences={() => router.push('/preferences')}
              />
            </View>
          ) : null}

          {/* Sharing Options */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Room Sharing & Availability</Text>
            <View style={styles.sharingGrid}>
              {pg.sharingOptions.map((opt) => (
                <AppCard key={opt.type} style={styles.sharingCard}>
                  <Text style={styles.sharingType}>{opt.type} Sharing</Text>
                  <Text style={styles.sharingPrice}>
                    {formatCurrency(opt.monthlyRent)}/mo
                  </Text>
                  <Text style={styles.sharingBeds}>
                    {opt.availableBeds} beds available
                  </Text>
                </AppCard>
              ))}
            </View>
          </View>

          {/* About */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About this Stay</Text>
            <AppCard>
              <Text style={styles.descText}>{pg.description}</Text>
              <Text style={styles.managedBy}>
                Managed by {pg.ownerDisplayName} • {pg.favouriteCount} people saved this stay
              </Text>
            </AppCard>
          </View>

          {/* Facilities */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Facilities & Amenities</Text>
            <AppCard>
              <View style={styles.facilitiesWrap}>
                {pg.facilities.map((fac) => (
                  <View key={fac} style={styles.facilityItem}>
                    <CheckCircle2 size={15} color={Palette.emerald} />
                    <Text style={styles.facilityText}>{fac}</Text>
                  </View>
                ))}
              </View>
            </AppCard>
          </View>

          {/* House Rules */}
          {pg.rules.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>House Guidelines</Text>
              <AppCard>
                {pg.rules.map((rule, i) => (
                  <Text key={i} style={styles.ruleItem}>
                    • {rule}
                  </Text>
                ))}
              </AppCard>
            </View>
          ) : null}

          {/* Map Preview */}
          <View style={styles.section}>
            <View style={styles.mapHeader}>
              <Text style={styles.sectionTitle}>Location & Directions</Text>
              <Pressable onPress={handleOpenDirections} style={styles.dirLink}>
                <Navigation size={14} color={Palette.forest} />
                <Text style={styles.dirText}>Open Google Maps</Text>
              </Pressable>
            </View>
            {Platform.OS !== 'web' && hasGoogleMapsKey ? (
              <View style={styles.mapWrap}>
                <MapErrorBoundary fallbackMessage="Tap 'Open Google Maps' above to view this PG location.">
                  <MapView
                    style={styles.map}
                    initialRegion={{
                      latitude: pg.coordinates.latitude,
                      longitude: pg.coordinates.longitude,
                      latitudeDelta: 0.012,
                      longitudeDelta: 0.012,
                    }}
                  >
                    <Marker coordinate={pg.coordinates} title={pg.title} />
                  </MapView>
                </MapErrorBoundary>
              </View>
            ) : (
              <AppCard style={styles.locationFallbackCard}>
                <Text style={styles.locationFallbackAddr}>
                  {pg.address}, {pg.area}, {pg.city}
                </Text>
                <Text style={styles.locationFallbackCoords}>
                  Coordinates: {pg.coordinates.latitude.toFixed(4)}, {pg.coordinates.longitude.toFixed(4)} • {distanceKm} km from you
                </Text>
                <View style={{ marginTop: Spacing.md }}>
                  <AppButton
                    title="Open Directions in Google Maps"
                    size="sm"
                    icon={<Navigation size={15} color={Palette.white} />}
                    onPress={handleOpenDirections}
                  />
                </View>
              </AppCard>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Action Bar */}
      {isSeeker ? (
        <View style={styles.bottomBar}>
          <Pressable
            onPress={() => toggleFavourite(pg.id)}
            style={styles.squareAction}
            accessibilityLabel="Toggle favourite"
          >
            <Heart
              size={20}
              color={isFav ? Palette.danger : Palette.textPrimary}
              fill={isFav ? Palette.danger : 'transparent'}
            />
          </Pressable>
          <Pressable
            onPress={handleToggleCompare}
            style={[
              styles.squareAction,
              isCompared && { backgroundColor: Palette.forest },
            ]}
            accessibilityLabel="Toggle compare"
          >
            <GitCompareArrows
              size={20}
              color={isCompared ? Palette.white : Palette.textPrimary}
            />
          </Pressable>
          <View style={{ flex: 1 }}>
            <AppButton
              title="Contact & Visit"
              icon={<Phone size={17} color={Palette.white} />}
              onPress={handleContactOwner}
            />
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingBottom: 100,
  },
  body: {
    padding: Spacing.base,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  title: {
    ...Typography.display,
    fontSize: 26,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: 6,
  },
  addressText: {
    ...Typography.body,
    color: Palette.textSecondary,
    flex: 1,
  },
  rentCard: {
    marginTop: Spacing.base,
  },
  rentTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  rentMicro: {
    ...Typography.micro,
  },
  rentMain: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.forest,
    marginTop: 2,
  },
  depositBox: {
    alignItems: 'flex-end',
  },
  depositVal: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.textPrimary,
    marginTop: 2,
  },
  quickSpecs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
  },
  specChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Palette.forestTint,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.sm,
  },
  specText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.forest,
  },
  section: {
    marginTop: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.h2,
    marginBottom: Spacing.md,
  },
  sharingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  sharingCard: {
    minWidth: '47%',
    flex: 1,
  },
  sharingType: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.textPrimary,
  },
  sharingPrice: {
    fontSize: 17,
    fontWeight: '800',
    color: Palette.forest,
    marginTop: 4,
  },
  sharingBeds: {
    fontSize: 12,
    color: Palette.textMuted,
    marginTop: 2,
  },
  descText: {
    ...Typography.body,
    color: Palette.textSecondary,
    lineHeight: 23,
  },
  managedBy: {
    ...Typography.caption,
    color: Palette.forest,
    fontWeight: '600',
    marginTop: Spacing.md,
  },
  facilitiesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  facilityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: '46%',
  },
  facilityText: {
    fontSize: 13,
    color: Palette.textPrimary,
    fontWeight: '500',
  },
  ruleItem: {
    ...Typography.body,
    color: Palette.textSecondary,
    marginBottom: 6,
  },
  mapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dirLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: Spacing.md,
  },
  dirText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forest,
  },
  mapWrap: {
    height: 190,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Palette.border,
  },
  map: {
    flex: 1,
  },
  locationFallbackCard: {
    backgroundColor: '#FAFCFB',
  },
  locationFallbackAddr: {
    ...Typography.bodyMedium,
  },
  locationFallbackCoords: {
    ...Typography.caption,
    color: Palette.textSecondary,
    marginTop: 4,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Palette.white,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
  },
  squareAction: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Palette.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
