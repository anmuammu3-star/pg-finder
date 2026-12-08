import { useRouter } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppInput } from '@/components/ui/AppInput';
import { Chip } from '@/components/ui/Chip';
import { FACILITY_OPTIONS } from '@/constants/options';
import { Palette, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import {
  ACPreference,
  FacilityKey,
  FoodPreference,
  GenderType,
  SharingType,
  UserPreferences,
} from '@/types';
import { DEFAULT_USER_PREFERENCES } from '@/utils/smartMatch';

const GENDERS: GenderType[] = ['Boys', 'Girls', 'Unisex'];
const AC_PREFS: ACPreference[] = ['AC', 'Non-AC', 'Both'];
const FOOD_PREFS: FoodPreference[] = ['Veg', 'Non-Veg', 'Both', 'No Food'];
const SHARING_PREFS: SharingType[] = ['Single', 'Double', 'Triple', 'Four+'];

export default function SmartMatchPreferencesScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const updatePreferences = useAppStore((s) => s.updatePreferences);

  const initial = user?.preferences || DEFAULT_USER_PREFERENCES;
  const [budgetMinText, setBudgetMinText] = useState(String(initial.budgetMin));
  const [budgetMaxText, setBudgetMaxText] = useState(String(initial.budgetMax));
  const [preferredGender, setPreferredGender] = useState<GenderType>(
    initial.preferredGender
  );
  const [acPreference, setAcPreference] = useState<ACPreference>(
    initial.acPreference
  );
  const [foodPreference, setFoodPreference] = useState<FoodPreference>(
    initial.foodPreference
  );
  const [preferredSharing, setPreferredSharing] = useState<SharingType[]>(
    initial.preferredSharing
  );
  const [mustHaveFacilities, setMustHaveFacilities] = useState<FacilityKey[]>(
    initial.mustHaveFacilities
  );
  const [saving, setSaving] = useState(false);

  const toggleSharing = (item: SharingType) => {
    setPreferredSharing((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const toggleFacility = (key: FacilityKey) => {
    setMustHaveFacilities((prev) =>
      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
    );
  };

  const handleSave = async () => {
    const min = Number(budgetMinText) || 5000;
    const max = Number(budgetMaxText) || 15000;
    if (max < min) {
      Alert.alert(
        'Invalid Budget Range',
        'Maximum budget must be greater than or equal to minimum budget.'
      );
      return;
    }
    const next: UserPreferences = {
      budgetMin: min,
      budgetMax: max,
      preferredGender,
      acPreference,
      foodPreference,
      preferredSharing:
        preferredSharing.length > 0 ? preferredSharing : ['Double'],
      mustHaveFacilities,
    };
    setSaving(true);
    try {
      await updatePreferences(next);
      Alert.alert(
        'Smart Match Updated',
        'All PG match scores have been recalculated based on your preferences.'
      );
      router.back();
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'Unable to save preferences.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <AppCard style={styles.explainerCard}>
          <View style={styles.explainerHead}>
            <Sparkles size={18} color={Palette.forest} />
            <Text style={styles.explainerTitle}>How Smart PG Match Works</Text>
          </View>
          <Text style={styles.explainerText}>
            Every PG receives a transparent 0–100% score weighted across Budget Fit (30%), Proximity (25%), Gender & Sharing (20%), AC & Food (15%), and Must-Have Amenities (10%).
          </Text>
        </AppCard>

        <View style={styles.budgetRow}>
          <View style={{ flex: 1 }}>
            <AppInput
              label="Min Budget (₹)"
              keyboardType="numeric"
              value={budgetMinText}
              onChangeText={setBudgetMinText}
            />
          </View>
          <View style={{ flex: 1 }}>
            <AppInput
              label="Max Budget (₹)"
              keyboardType="numeric"
              value={budgetMaxText}
              onChangeText={setBudgetMaxText}
            />
          </View>
        </View>

        <Text style={styles.label}>Preferred PG Type</Text>
        <View style={styles.chips}>
          {GENDERS.map((g) => (
            <Chip
              key={g}
              label={g}
              selected={preferredGender === g}
              onPress={() => setPreferredGender(g)}
            />
          ))}
        </View>

        <Text style={styles.label}>Room Cooling Preference</Text>
        <View style={styles.chips}>
          {AC_PREFS.map((ac) => (
            <Chip
              key={ac}
              label={ac}
              selected={acPreference === ac}
              onPress={() => setAcPreference(ac)}
            />
          ))}
        </View>

        <Text style={styles.label}>Food Preference</Text>
        <View style={styles.chips}>
          {FOOD_PREFS.map((food) => (
            <Chip
              key={food}
              label={food}
              selected={foodPreference === food}
              onPress={() => setFoodPreference(food)}
            />
          ))}
        </View>

        <Text style={styles.label}>Preferred Sharing Options</Text>
        <View style={styles.chips}>
          {SHARING_PREFS.map((sh) => (
            <Chip
              key={sh}
              label={sh}
              selected={preferredSharing.includes(sh)}
              onPress={() => toggleSharing(sh)}
            />
          ))}
        </View>

        <Text style={styles.label}>Must-Have Facilities</Text>
        <View style={styles.chips}>
          {FACILITY_OPTIONS.map((fac) => (
            <Chip
              key={fac.key}
              label={fac.key}
              selected={mustHaveFacilities.includes(fac.key)}
              onPress={() => toggleFacility(fac.key)}
            />
          ))}
        </View>

        <View style={styles.saveWrap}>
          <AppButton
            title="Save & Recalculate Matches"
            size="lg"
            loading={saving}
            onPress={handleSave}
          />
        </View>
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
  explainerCard: {
    backgroundColor: Palette.forestTint,
    borderColor: Palette.forestMuted,
    marginBottom: Spacing.lg,
  },
  explainerHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  explainerTitle: {
    ...Typography.h3,
    color: Palette.forest,
  },
  explainerText: {
    ...Typography.caption,
    color: Palette.forestDark,
    lineHeight: 19,
  },
  budgetRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  label: {
    ...Typography.h3,
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  saveWrap: {
    marginTop: Spacing.lg,
  },
});
