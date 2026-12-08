import { X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { Chip } from '@/components/ui/Chip';
import { FACILITY_OPTIONS } from '@/constants/options';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { DEFAULT_FILTERS } from '@/store/useAppStore';
import {
  ACPreference,
  FacilityKey,
  FoodPreference,
  GenderType,
  PGFilterState,
  SharingType,
} from '@/types';
import { formatCurrency } from '@/utils/smartMatch';

interface FilterModalProps {
  visible: boolean;
  initialFilters: PGFilterState;
  onApply: (filters: PGFilterState) => void;
  onClose: () => void;
}

const GENDERS: (GenderType | 'All')[] = ['All', 'Boys', 'Girls', 'Unisex'];
const AC_OPTIONS: (ACPreference | 'All')[] = ['All', 'AC', 'Non-AC', 'Both'];
const FOOD_OPTIONS: (FoodPreference | 'All')[] = [
  'All',
  'Veg',
  'Non-Veg',
  'Both',
  'No Food',
];
const SHARING_OPTIONS: SharingType[] = ['Single', 'Double', 'Triple', 'Four+'];
const BUDGET_PRESETS = [8000, 10000, 12000, 15000, 20000, 25000];
const SORT_OPTIONS: { key: PGFilterState['sortBy']; label: string }[] = [
  { key: 'match', label: 'Smart Match %' },
  { key: 'distance', label: 'Nearest First' },
  { key: 'rent_asc', label: 'Rent: Low to High' },
  { key: 'rent_desc', label: 'Rent: High to Low' },
  { key: 'popular', label: 'Most Favourited' },
];

export function FilterModal({
  visible,
  initialFilters,
  onApply,
  onClose,
}: FilterModalProps) {
  const [draft, setDraft] = useState<PGFilterState>(initialFilters);

  useEffect(() => {
    if (visible) {
      setDraft(initialFilters);
    }
  }, [visible, initialFilters]);

  const toggleSharing = (item: SharingType) => {
    const exists = draft.sharingTypes.includes(item);
    setDraft({
      ...draft,
      sharingTypes: exists
        ? draft.sharingTypes.filter((s) => s !== item)
        : [...draft.sharingTypes, item],
    });
  };

  const toggleFacility = (key: FacilityKey) => {
    const exists = draft.facilities.includes(key);
    setDraft({
      ...draft,
      facilities: exists
        ? draft.facilities.filter((f) => f !== key)
        : [...draft.facilities, key],
    });
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.root}>
        <View style={styles.header}>
          <Text style={styles.title}>Search & Filters</Text>
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <X size={20} color={Palette.textPrimary} />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.sectionTitle}>Sort Results By</Text>
          <View style={styles.chipGrid}>
            {SORT_OPTIONS.map((opt) => (
              <Chip
                key={opt.key}
                label={opt.label}
                selected={draft.sortBy === opt.key}
                onPress={() => setDraft({ ...draft, sortBy: opt.key })}
              />
            ))}
          </View>

          <Text style={styles.sectionTitle}>PG Type (Gender)</Text>
          <View style={styles.chipGrid}>
            {GENDERS.map((g) => (
              <Chip
                key={g}
                label={g}
                selected={draft.gender === g}
                onPress={() => setDraft({ ...draft, gender: g })}
              />
            ))}
          </View>

          <Text style={styles.sectionTitle}>Max Monthly Budget</Text>
          <View style={styles.chipGrid}>
            {BUDGET_PRESETS.map((cap) => (
              <Chip
                key={cap}
                label={cap === 25000 ? 'Any (₹25k+)' : `Up to ${formatCurrency(cap)}`}
                selected={draft.budgetMax === cap}
                onPress={() => setDraft({ ...draft, budgetMax: cap })}
              />
            ))}
          </View>

          <Text style={styles.sectionTitle}>Air Conditioning</Text>
          <View style={styles.chipGrid}>
            {AC_OPTIONS.map((ac) => (
              <Chip
                key={ac}
                label={ac}
                selected={draft.acType === ac}
                onPress={() => setDraft({ ...draft, acType: ac })}
              />
            ))}
          </View>

          <Text style={styles.sectionTitle}>Food Preference</Text>
          <View style={styles.chipGrid}>
            {FOOD_OPTIONS.map((food) => (
              <Chip
                key={food}
                label={food}
                selected={draft.foodPreference === food}
                onPress={() => setDraft({ ...draft, foodPreference: food })}
              />
            ))}
          </View>

          <Text style={styles.sectionTitle}>Sharing Options</Text>
          <View style={styles.chipGrid}>
            {SHARING_OPTIONS.map((sharing) => (
              <Chip
                key={sharing}
                label={sharing}
                selected={draft.sharingTypes.includes(sharing)}
                onPress={() => toggleSharing(sharing)}
              />
            ))}
          </View>

          <Text style={styles.sectionTitle}>Facilities</Text>
          <View style={styles.chipGrid}>
            {FACILITY_OPTIONS.map((fac) => (
              <Chip
                key={fac.key}
                label={fac.key}
                selected={draft.facilities.includes(fac.key)}
                onPress={() => toggleFacility(fac.key)}
              />
            ))}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.footerHalf}>
            <AppButton
              title="Reset All"
              variant="outline"
              onPress={() =>
                setDraft({ ...DEFAULT_FILTERS, searchQuery: draft.searchQuery })
              }
            />
          </View>
          <View style={styles.footerHalf}>
            <AppButton
              title="Apply Filters"
              onPress={() => {
                onApply(draft);
                onClose();
              }}
            />
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    backgroundColor: Palette.white,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  title: {
    ...Typography.h2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    backgroundColor: Palette.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
  sectionTitle: {
    ...Typography.h3,
    marginTop: Spacing.base,
    marginBottom: Spacing.sm,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.base,
    backgroundColor: Palette.white,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
  },
  footerHalf: {
    flex: 1,
  },
});
