import { Image } from 'expo-image';
import {
  GitCompareArrows,
  Heart,
  MapPin,
  Sparkles,
  Utensils,
  Wind,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Palette, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { PGListing, SmartMatchResult } from '@/types';
import { formatRentRange } from '@/utils/formatting';

interface PGCardProps {
  pg: PGListing;
  match?: SmartMatchResult;
  distanceKm?: number;
  isFavourite?: boolean;
  isCompared?: boolean;
  onPress: () => void;
  onToggleFavourite?: () => void;
  onToggleCompare?: () => void;
  compact?: boolean;
}

export function PGCard({
  pg,
  match,
  distanceKm,
  isFavourite = false,
  isCompared = false,
  onPress,
  onToggleFavourite,
  onToggleCompare,
  compact = false,
}: PGCardProps) {
  const heroPhoto =
    pg.photos[0] ||
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`View ${pg.title} in ${pg.area}`}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        Shadows.card,
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.imageWrap, compact && styles.imageWrapCompact]}>
        <Image
          source={{ uri: heroPhoto }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />

        <View style={styles.topOverlay}>
          {match ? (
            <View style={styles.matchPill}>
              <Sparkles size={12} color={Palette.white} />
              <Text style={styles.matchPillText}>{match.totalScore}% Match</Text>
            </View>
          ) : (
            <Badge label={pg.gender} tone="forest" />
          )}

          <View style={styles.actionButtons}>
            {onToggleCompare ? (
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  onToggleCompare();
                }}
                hitSlop={8}
                accessibilityLabel={isCompared ? 'Remove from compare' : 'Add to compare'}
                style={[styles.iconCircle, isCompared && styles.iconCircleActive]}
              >
                <GitCompareArrows
                  size={16}
                  color={isCompared ? Palette.white : Palette.textPrimary}
                />
              </Pressable>
            ) : null}

            {onToggleFavourite ? (
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  onToggleFavourite();
                }}
                hitSlop={8}
                accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
                style={styles.iconCircle}
              >
                <Heart
                  size={17}
                  color={isFavourite ? Palette.danger : Palette.textPrimary}
                  fill={isFavourite ? Palette.danger : 'transparent'}
                />
              </Pressable>
            ) : null}
          </View>
        </View>

        {pg.photos.length > 1 ? (
          <View style={styles.photoCountBadge}>
            <Text style={styles.photoCountText}>{pg.photos.length} photos</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {pg.title}
          </Text>
          <Badge
            label={pg.gender}
            tone={pg.gender === 'Girls' ? 'gold' : pg.gender === 'Boys' ? 'info' : 'emerald'}
          />
        </View>

        <View style={styles.locationRow}>
          <MapPin size={13} color={Palette.textMuted} />
          <Text style={styles.locationText} numberOfLines={1}>
            {pg.area}, {pg.city}
            {typeof distanceKm === 'number' ? ` • ${distanceKm} km` : ''}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaTag}>
            <Wind size={12} color={Palette.forest} />
            <Text style={styles.metaTagText}>{pg.acType}</Text>
          </View>
          <View style={styles.metaTag}>
            <Utensils size={12} color={Palette.forest} />
            <Text style={styles.metaTagText}>{pg.foodPreference}</Text>
          </View>
          <Text style={styles.sharingText} numberOfLines={1}>
            {pg.sharingTypes.join(' • ')}
          </Text>
        </View>

        <View style={styles.footerRow}>
          <View>
            <Text style={styles.rentLabel}>Monthly Rent</Text>
            <Text style={styles.rentValue}>{formatRentRange(pg.rentMin, pg.rentMax)}</Text>
          </View>
          <View style={styles.favStat}>
            <Heart size={13} color={Palette.textMuted} />
            <Text style={styles.favCountText}>{pg.favouriteCount}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Palette.border,
    overflow: 'hidden',
    marginBottom: Spacing.base,
  },
  cardCompact: {
    width: 288,
    marginRight: Spacing.md,
    marginBottom: 4,
  },
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.99 }],
  },
  imageWrap: {
    height: 184,
    backgroundColor: Palette.surfaceSecondary,
    position: 'relative',
  },
  imageWrapCompact: {
    height: 156,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  topOverlay: {
    position: 'absolute',
    top: Spacing.md,
    left: Spacing.md,
    right: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  matchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Palette.forest,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  matchPillText: {
    color: Palette.white,
    fontSize: 12,
    fontWeight: '700',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleActive: {
    backgroundColor: Palette.forest,
  },
  photoCountBadge: {
    position: 'absolute',
    right: Spacing.md,
    bottom: Spacing.sm,
    backgroundColor: 'rgba(15,27,21,0.7)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  photoCountText: {
    color: Palette.white,
    fontSize: 11,
    fontWeight: '600',
  },
  body: {
    padding: Spacing.base,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  title: {
    ...Typography.h3,
    flex: 1,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 5,
  },
  locationText: {
    ...Typography.caption,
    color: Palette.textSecondary,
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  metaTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.forestTint,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.xs,
  },
  metaTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.forest,
  },
  sharingText: {
    fontSize: 12,
    color: Palette.textMuted,
    fontWeight: '500',
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
  },
  rentLabel: {
    ...Typography.micro,
    textTransform: 'uppercase',
  },
  rentValue: {
    fontSize: 17,
    fontWeight: '700',
    color: Palette.forest,
    marginTop: 2,
  },
  favStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  favCountText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.textMuted,
  },
});
