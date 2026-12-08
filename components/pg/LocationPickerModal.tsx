import { Check, LocateFixed, MapPin, Search, X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { LOCATION_PRESETS } from '@/constants/options';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import {
  detectCurrentLocation,
  geocodeAddressQuery,
} from '@/services/locationService';
import { GeoCoordinates } from '@/types';

interface LocationPickerModalProps {
  visible: boolean;
  currentArea: string;
  currentCity: string;
  onSelect: (area: string, city: string, coords: GeoCoordinates) => Promise<void>;
  onClose: () => void;
}

export function LocationPickerModal({
  visible,
  currentArea,
  currentCity,
  onSelect,
  onClose,
}: LocationPickerModalProps) {
  const [query, setQuery] = useState('');
  const [loadingGps, setLoadingGps] = useState(false);
  const [loadingSearch, setLoadingSearch] = useState(false);

  const handleUseCurrentGPS = async () => {
    setLoadingGps(true);
    try {
      const resolved = await detectCurrentLocation();
      await onSelect(resolved.area, resolved.city, resolved.coordinates);
      onClose();
    } catch (err) {
      Alert.alert(
        'Location Unavailable',
        err instanceof Error ? err.message : 'Unable to detect GPS location.'
      );
    } finally {
      setLoadingGps(false);
    }
  };

  const handleSearchLocation = async () => {
    if (!query.trim()) return;
    setLoadingSearch(true);
    try {
      const resolved = await geocodeAddressQuery(query);
      await onSelect(resolved.area, resolved.city, resolved.coordinates);
      setQuery('');
      onClose();
    } catch (err) {
      Alert.alert(
        'Location Not Found',
        err instanceof Error ? err.message : 'Try picking one of the hubs below.'
      );
    } finally {
      setLoadingSearch(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.root}>
        <View style={styles.header}>
          <Text style={styles.title}>Change Location</Text>
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <X size={20} color={Palette.textPrimary} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <AppButton
            title={loadingGps ? 'Detecting GPS...' : 'Use Current GPS Location'}
            onPress={handleUseCurrentGPS}
            loading={loadingGps}
            icon={<LocateFixed size={18} color={Palette.white} />}
          />

          <View style={styles.searchSection}>
            <AppInput
              label="Search Locality or City"
              placeholder="e.g. Koramangala, Bengaluru"
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
              onSubmitEditing={handleSearchLocation}
              leftIcon={<Search size={18} color={Palette.textMuted} />}
              rightElement={
                loadingSearch ? (
                  <ActivityIndicator size="small" color={Palette.forest} />
                ) : (
                  <Pressable onPress={handleSearchLocation}>
                    <Text style={styles.goText}>Go</Text>
                  </Pressable>
                )
              }
            />
          </View>

          <Text style={styles.sectionLabel}>Popular Student & Tech Hubs</Text>
          <View style={styles.presetList}>
            {LOCATION_PRESETS.map((preset) => {
              const isSelected =
                preset.area.toLowerCase() === currentArea.toLowerCase() &&
                preset.city.toLowerCase() === currentCity.toLowerCase();
              return (
                <Pressable
                  key={preset.id}
                  onPress={async () => {
                    await onSelect(preset.area, preset.city, preset.coordinates);
                    onClose();
                  }}
                  style={({ pressed }) => [
                    styles.presetRow,
                    isSelected && styles.presetRowSelected,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <View style={styles.presetLeft}>
                    <View
                      style={[
                        styles.pinCircle,
                        isSelected && { backgroundColor: Palette.forest },
                      ]}
                    >
                      <MapPin
                        size={16}
                        color={isSelected ? Palette.white : Palette.forest}
                      />
                    </View>
                    <View>
                      <Text style={styles.presetArea}>{preset.area}</Text>
                      <Text style={styles.presetCity}>{preset.city}</Text>
                    </View>
                  </View>
                  {isSelected ? <Check size={18} color={Palette.forest} /> : null}
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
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
  searchSection: {
    marginTop: Spacing.lg,
  },
  goText: {
    color: Palette.forest,
    fontWeight: '700',
    fontSize: 14,
  },
  sectionLabel: {
    ...Typography.h3,
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  presetList: {
    gap: Spacing.sm,
  },
  presetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.white,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  presetRowSelected: {
    borderColor: Palette.forest,
    backgroundColor: Palette.forestTint,
  },
  presetLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  pinCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.forestTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetArea: {
    ...Typography.bodyMedium,
  },
  presetCity: {
    ...Typography.caption,
    color: Palette.textMuted,
  },
});
