import { useRouter } from 'expo-router';
import {
  List,
  Map as MapIcon,
  MapPin,
  Navigation,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Linking,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { FilterModal } from '@/components/pg/FilterModal';
import { LocationPickerModal } from '@/components/pg/LocationPickerModal';
import { MapErrorBoundary } from '@/components/pg/MapErrorBoundary';
import { PGCard } from '@/components/pg/PGCard';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { AppButton } from '@/components/ui/AppButton';
import { LOCATION_PRESETS } from '@/constants/options';
import { Palette, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { countActiveFilters, enrichAndFilterPGs } from '@/features/user/pgFilterUtils';
import { useDebounce } from '@/hooks/useDebounce';
import { useAppStore } from '@/store/useAppStore';
import { DEFAULT_USER_PREFERENCES, formatCurrency } from '@/utils/smartMatch';

export default function ExploreScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const pgs = useAppStore((s) => s.pgs);
  const favouriteIds = useAppStore((s) => s.favouriteIds);
  const compareIds = useAppStore((s) => s.compareIds);
  const filters = useAppStore((s) => s.filters);
  const isLoadingPGs = useAppStore((s) => s.isLoadingPGs);

  const setFilters = useAppStore((s) => s.setFilters);
  const resetFilters = useAppStore((s) => s.resetFilters);
  const refreshPGs = useAppStore((s) => s.refreshPGs);
  const toggleFavourite = useAppStore((s) => s.toggleFavourite);
  const toggleCompare = useAppStore((s) => s.toggleCompare);
  const updateLocation = useAppStore((s) => s.updateLocation);

  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [filterVisible, setFilterVisible] = useState(false);
  const [locationVisible, setLocationVisible] = useState(false);
  const [selectedMapPgId, setSelectedMapPgId] = useState<string | null>(null);
  const hasGoogleMapsKey = Boolean(
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY?.trim()
  );

  const debouncedQuery = useDebounce(filters.searchQuery, 200);
  const activeFilterCount = countActiveFilters(filters);

  const coords = user?.coordinates || LOCATION_PRESETS[0].coordinates;
  const city = user?.city || LOCATION_PRESETS[0].city;
  const area = user?.area || LOCATION_PRESETS[0].area;
  const prefs = user?.preferences || DEFAULT_USER_PREFERENCES;

  const results = useMemo(
    () =>
      enrichAndFilterPGs(
        pgs,
        { ...filters, searchQuery: debouncedQuery },
        coords,
        city,
        prefs
      ),
    [pgs, filters, debouncedQuery, coords, city, prefs]
  );

  const selectedMapItem = useMemo(
    () =>
      results.find((r) => r.pg.id === selectedMapPgId) || results[0] || null,
    [results, selectedMapPgId]
  );

  const handleCompare = (pgId: string) => {
    const res = toggleCompare(pgId);
    if (res.limitReached) {
      Alert.alert(
        'Compare Limit Reached',
        'You can compare up to 3 PGs simultaneously.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      {/* Header & Search */}
      <View style={styles.topPanel}>
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.heading}>Explore PGs</Text>
            <Pressable
              onPress={() => setLocationVisible(true)}
              style={styles.locSubBtn}
            >
              <MapPin size={13} color={Palette.forest} />
              <Text style={styles.locSubText}>
                Near {area}, {city} (Change)
              </Text>
            </Pressable>
          </View>

          <View style={styles.modeSwitch}>
            <Pressable
              onPress={() => setViewMode('list')}
              style={[styles.modeBtn, viewMode === 'list' && styles.modeBtnActive]}
            >
              <List
                size={16}
                color={viewMode === 'list' ? Palette.white : Palette.textSecondary}
              />
              <Text
                style={[
                  styles.modeLabel,
                  viewMode === 'list' && styles.modeLabelActive,
                ]}
              >
                List
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setViewMode('map')}
              style={[styles.modeBtn, viewMode === 'map' && styles.modeBtnActive]}
            >
              <MapIcon
                size={16}
                color={viewMode === 'map' ? Palette.white : Palette.textSecondary}
              />
              <Text
                style={[
                  styles.modeLabel,
                  viewMode === 'map' && styles.modeLabelActive,
                ]}
              >
                Map
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.searchRow}>
          <View style={styles.searchInputWrap}>
            <Search size={18} color={Palette.textMuted} />
            <TextInput
              placeholder="Search PG, locality, or city..."
              placeholderTextColor={Palette.textMuted}
              value={filters.searchQuery}
              onChangeText={(text) => setFilters({ searchQuery: text })}
              style={styles.searchInput}
            />
            {filters.searchQuery ? (
              <Pressable onPress={() => setFilters({ searchQuery: '' })}>
                <X size={16} color={Palette.textMuted} />
              </Pressable>
            ) : null}
          </View>

          <Pressable
            onPress={() => setFilterVisible(true)}
            style={[
              styles.filterBtn,
              activeFilterCount > 0 && styles.filterBtnActive,
            ]}
          >
            <SlidersHorizontal
              size={18}
              color={activeFilterCount > 0 ? Palette.white : Palette.forest}
            />
            {activeFilterCount > 0 ? (
              <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
            ) : null}
          </Pressable>
        </View>

        <View style={styles.quickMetaRow}>
          <Text style={styles.countText}>
            {results.length} {results.length === 1 ? 'stay' : 'stays'} found
          </Text>
          {activeFilterCount > 0 ? (
            <Pressable onPress={resetFilters}>
              <Text style={styles.clearLink}>Clear Filters</Text>
            </Pressable>
          ) : (
            <Chip
              label={
                filters.sortBy === 'match'
                  ? 'Sorted: Smart Match'
                  : filters.sortBy === 'distance'
                    ? 'Sorted: Nearest'
                    : filters.sortBy === 'rent_asc'
                      ? 'Sorted: Rent Low'
                      : filters.sortBy === 'rent_desc'
                        ? 'Sorted: Rent High'
                        : 'Sorted: Popular'
              }
              onPress={() => setFilterVisible(true)}
            />
          )}
        </View>
      </View>

      {viewMode === 'list' ? (
        <FlatList
          data={results}
          keyExtractor={(item) => item.pg.id}
          refreshing={isLoadingPGs}
          onRefresh={refreshPGs}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState
              icon={<Search size={28} color={Palette.forest} />}
              title="No matching PGs"
              subtitle="Try broadening your budget, removing a facility filter, or switching cities."
              actionLabel="Reset All Filters"
              onAction={resetFilters}
            />
          }
          renderItem={({ item }) => (
            <PGCard
              pg={item.pg}
              match={item.match}
              distanceKm={item.distanceKm}
              isFavourite={favouriteIds.includes(item.pg.id)}
              isCompared={compareIds.includes(item.pg.id)}
              onPress={() => router.push(`/pg/${item.pg.id}`)}
              onToggleFavourite={() => toggleFavourite(item.pg.id)}
              onToggleCompare={() => handleCompare(item.pg.id)}
            />
          )}
        />
      ) : Platform.OS === 'web' || !hasGoogleMapsKey ? (
        <ScrollView contentContainerStyle={styles.listContent}>
          <View style={styles.mapFallbackCard}>
            <View style={styles.mapFallbackHeader}>
              <MapIcon size={20} color={Palette.forest} />
              <Text style={styles.mapFallbackTitle}>
                Nearby PG Coordinates & Directions
              </Text>
            </View>
            <Text style={styles.mapFallbackSub}>
              Tap any PG below to view its details or launch turn-by-turn directions in Google Maps.
            </Text>
          </View>

          {results.map((item) => (
            <View key={item.pg.id} style={styles.mapRowCard}>
              <View style={styles.mapRowLeft}>
                <Text style={styles.mapRowTitle}>{item.pg.title}</Text>
                <Text style={styles.mapRowMeta}>
                  {item.pg.area}, {item.pg.city} • {item.distanceKm} km away
                </Text>
                <Text style={styles.mapRowPrice}>
                  From {formatCurrency(item.pg.rentMin)}/mo • {item.match.totalScore}% Match
                </Text>
              </View>
              <View style={styles.mapRowActions}>
                <AppButton
                  title="Details"
                  size="sm"
                  fullWidth={false}
                  variant="secondary"
                  onPress={() => router.push(`/pg/${item.pg.id}`)}
                />
                <AppButton
                  title="Directions"
                  size="sm"
                  fullWidth={false}
                  icon={<Navigation size={13} color={Palette.white} />}
                  onPress={() => {
                    const url = `https://www.google.com/maps/search/?api=1&query=${item.pg.coordinates.latitude},${item.pg.coordinates.longitude}`;
                    Linking.openURL(url).catch(() =>
                      Alert.alert('Maps Unavailable', 'Could not open Google Maps.')
                    );
                  }}
                />
              </View>
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.mapContainer}>
          <MapErrorBoundary>
            <MapView
              style={StyleSheet.absoluteFill}
              initialRegion={{
                latitude: selectedMapItem?.pg.coordinates.latitude ?? coords.latitude,
                longitude: selectedMapItem?.pg.coordinates.longitude ?? coords.longitude,
                latitudeDelta: 0.08,
                longitudeDelta: 0.08,
              }}
              showsUserLocation
            >
              {results.map((item) => (
                <Marker
                  key={item.pg.id}
                  coordinate={item.pg.coordinates}
                  pinColor={
                    selectedMapItem?.pg.id === item.pg.id
                      ? Palette.forest
                      : '#2E8B57'
                  }
                  title={item.pg.title}
                  description={`${formatCurrency(item.pg.rentMin)}/mo • ${item.match.totalScore}% Match`}
                  onPress={() => setSelectedMapPgId(item.pg.id)}
                />
              ))}
            </MapView>
          </MapErrorBoundary>

          {selectedMapItem ? (
            <View style={[styles.mapCardOverlay, Shadows.elevated]}>
              <PGCard
                pg={selectedMapItem.pg}
                match={selectedMapItem.match}
                distanceKm={selectedMapItem.distanceKm}
                isFavourite={favouriteIds.includes(selectedMapItem.pg.id)}
                isCompared={compareIds.includes(selectedMapItem.pg.id)}
                onPress={() => router.push(`/pg/${selectedMapItem.pg.id}`)}
                onToggleFavourite={() => toggleFavourite(selectedMapItem.pg.id)}
                onToggleCompare={() => handleCompare(selectedMapItem.pg.id)}
              />
            </View>
          ) : null}
        </View>
      )}

      <FilterModal
        visible={filterVisible}
        initialFilters={filters}
        onApply={setFilters}
        onClose={() => setFilterVisible(false)}
      />

      <LocationPickerModal
        visible={locationVisible}
        currentArea={area}
        currentCity={city}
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
  topPanel: {
    backgroundColor: Palette.white,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  heading: {
    ...Typography.h1,
  },
  locSubBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locSubText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.forest,
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: Palette.surfaceSecondary,
    borderRadius: Radius.pill,
    padding: 3,
  },
  modeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  modeBtnActive: {
    backgroundColor: Palette.forest,
  },
  modeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  modeLabelActive: {
    color: Palette.white,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  searchInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Palette.background,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.borderStrong,
    paddingHorizontal: Spacing.md,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  filterBtn: {
    height: 44,
    minWidth: 44,
    paddingHorizontal: 12,
    borderRadius: Radius.md,
    backgroundColor: Palette.forestTint,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  filterBtnActive: {
    backgroundColor: Palette.forest,
  },
  filterBadgeText: {
    color: Palette.white,
    fontSize: 12,
    fontWeight: '700',
  },
  quickMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
  countText: {
    ...Typography.caption,
    fontWeight: '600',
  },
  clearLink: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.danger,
  },
  listContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  mapCardOverlay: {
    position: 'absolute',
    left: Spacing.base,
    right: Spacing.base,
    bottom: 0,
  },
  webMapFallback: {
    flex: 1,
    justifyContent: 'center',
  },
  mapFallbackCard: {
    backgroundColor: Palette.forestTint,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.forestMuted,
    padding: Spacing.base,
    marginBottom: Spacing.md,
  },
  mapFallbackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 4,
  },
  mapFallbackTitle: {
    ...Typography.h3,
    color: Palette.forest,
  },
  mapFallbackSub: {
    ...Typography.caption,
    color: Palette.forestDark,
  },
  mapRowCard: {
    backgroundColor: Palette.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  mapRowLeft: {
    gap: 3,
  },
  mapRowTitle: {
    ...Typography.h3,
  },
  mapRowMeta: {
    ...Typography.caption,
    color: Palette.textSecondary,
  },
  mapRowPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forest,
  },
  mapRowActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
});
