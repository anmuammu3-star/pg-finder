import { LinearGradient } from 'expo-linear-gradient';
import { BellRing, Quote, RefreshCw, Share2 } from 'lucide-react-native';
import React from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { Palette, Radius, Shadows, Spacing } from '@/constants/theme';
import { DailyQuote } from '@/types';

interface DailyQuoteCardProps {
  quote: DailyQuote;
  onRefresh: () => void;
  onTestNotification?: () => void;
}

export function DailyQuoteCard({
  quote,
  onRefresh,
  onTestNotification,
}: DailyQuoteCardProps) {
  const handleShare = async () => {
    try {
      await Share.share({
        message: `"${quote.text}" — ${quote.author}\n\nShared from PG Finder`,
      });
    } catch {
      // Ignore user cancel
    }
  };

  return (
    <LinearGradient
      colors={[Palette.forest, Palette.forestDark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, Shadows.card]}
    >
      <View style={styles.topRow}>
        <View style={styles.badge}>
          <Quote size={12} color="#B8DFCA" />
          <Text style={styles.badgeText}>DAILY MOTIVATION • {quote.category.toUpperCase()}</Text>
        </View>
        <View style={styles.actions}>
          {onTestNotification ? (
            <Pressable
              onPress={onTestNotification}
              hitSlop={8}
              accessibilityLabel="Send quote notification now"
              style={styles.iconBtn}
            >
              <BellRing size={15} color={Palette.white} />
            </Pressable>
          ) : null}
          <Pressable
            onPress={handleShare}
            hitSlop={8}
            accessibilityLabel="Share daily quote"
            style={styles.iconBtn}
          >
            <Share2 size={15} color={Palette.white} />
          </Pressable>
          <Pressable
            onPress={onRefresh}
            hitSlop={8}
            accessibilityLabel="Next motivational quote"
            style={styles.iconBtn}
          >
            <RefreshCw size={15} color={Palette.white} />
          </Pressable>
        </View>
      </View>

      <Text style={styles.quoteText}>"{quote.text}"</Text>
      <Text style={styles.authorText}>— {quote.author}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.xl,
    padding: Spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  badgeText: {
    color: '#CBE7D8',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  iconBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quoteText: {
    color: Palette.white,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 23,
  },
  authorText: {
    color: '#B8DFCA',
    fontSize: 12,
    fontWeight: '500',
    marginTop: Spacing.sm,
  },
});
