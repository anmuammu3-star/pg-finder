import { useRouter } from 'expo-router';
import { Heart } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Alert, FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { PGCard } from '@/components/pg/PGCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { LOCATION_PRESETS } from '@/constants/options';
import { Palette, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import {
  calculateDistanceKm,
  computeSmartMatch,
  DEFAULT_USER_PREFERENCES,
} from '@/utils/smartMatch';

export default function FavouritesScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const pgs = useAppStore((s) => s.pgs);
  const favouriteIds = useAppStore((s) => s.favouriteIds);
  const compareIds = useAppStore((s) => s.compareIds);
  const toggleFavourite = useAppStore((s) => s.toggleFavourite);
  const toggleCompare = useAppStore((s) => s.toggleCompare);

  const coords = user?.coordinates || LOCATION_PRESETS[0].coordinates;
  const city = user?.city || LOCATION_PRESETS[0].city;
  const prefs = user?.preferences || DEFAULT_USER_PREFERENCES;

  const savedItems = useMemo(
    () =>
      pgs
        .filter((pg) => favouriteIds.includes(pg.id))
        .map((pg) => ({
          pg,
          distanceKm: calculateDistanceKm(coords, pg.coordinates),
          match: computeSmartMatch(pg, coords, city, prefs),
        })),
    [pgs, favouriteIds, coords, city, prefs]
  );

  const handleCompare = (pgId: string) => {
    const res = toggleCompare(pgId);
    if (res.limitReached) {
      Alert.alert(
        'Compare Limit Reached',
        'You can compare up to 3 PGs at once.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>Saved Favourites</Text>
        <Text style={styles.subtitle}>
          {savedItems.length} {savedItems.length === 1 ? 'property' : 'properties'} shortlisted privately
        </Text>
      </View>

      <FlatList
        data={savedItems}
        keyExtractor={(item) => item.pg.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState
            icon={<Heart size={28} color={Palette.forest} />}
            title="No favourites yet"
            subtitle="Tap the heart icon on any PG to shortlist stays for visits and side-by-side comparison."
            actionLabel="Explore PGs"
            onAction={() => router.push('/(user)/explore')}
          />
        }
        renderItem={({ item }) => (
          <PGCard
            pg={item.pg}
            match={item.match}
            distanceKm={item.distanceKm}
            isFavourite
            isCompared={compareIds.includes(item.pg.id)}
            onPress={() => router.push(`/pg/${item.pg.id}`)}
            onToggleFavourite={() => toggleFavourite(item.pg.id)}
            onToggleCompare={() => handleCompare(item.pg.id)}
          />
        )}
      />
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
  },
  title: {
    ...Typography.h1,
  },
  subtitle: {
    ...Typography.caption,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  listContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
});
