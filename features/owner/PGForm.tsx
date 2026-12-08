import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import {
  Camera,
  ImagePlus,
  LocateFixed,
  MapPin,
  Trash2,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppInput } from '@/components/ui/AppInput';
import { Chip } from '@/components/ui/Chip';
import { FACILITY_OPTIONS, LOCATION_PRESETS } from '@/constants/options';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import {
  capturePropertyImage,
  pickMultiplePropertyImages,
  uploadPropertyPhotos,
} from '@/services/imageUploadService';
import {
  detectCurrentLocation,
  geocodeAddressQuery,
} from '@/services/locationService';
import { CreatePGInput } from '@/services/pgService';
import {
  ACPreference,
  FacilityKey,
  FoodPreference,
  GenderType,
  GeoCoordinates,
  PGListing,
  PGSharingOption,
  SharingType,
} from '@/types';
import { PGFormValues, pgFormSchema } from '@/utils/validation';

const GENDERS: GenderType[] = ['Boys', 'Girls', 'Unisex'];
const AC_OPTIONS: ACPreference[] = ['AC', 'Non-AC', 'Both'];
const FOOD_OPTIONS: FoodPreference[] = ['Veg', 'Non-Veg', 'Both', 'No Food'];
const SHARING_OPTIONS: SharingType[] = ['Single', 'Double', 'Triple', 'Four+'];

const SAMPLE_INTERIOR_PHOTOS = [
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80',
];

interface PGFormProps {
  ownerId: string;
  initialPG?: PGListing;
  submitLabel: string;
  onSubmitPG: (
    payload: Omit<CreatePGInput, 'ownerId' | 'ownerDisplayName' | 'ownerContactPhone'>
  ) => Promise<void>;
}

export function PGForm({
  ownerId,
  initialPG,
  submitLabel,
  onSubmitPG,
}: PGFormProps) {
  const [gender, setGender] = useState<GenderType>(initialPG?.gender || 'Unisex');
  const [acType, setAcType] = useState<ACPreference>(initialPG?.acType || 'Both');
  const [foodPreference, setFoodPreference] = useState<FoodPreference>(
    initialPG?.foodPreference || 'Both'
  );
  const [sharingTypes, setSharingTypes] = useState<SharingType[]>(
    initialPG?.sharingTypes || ['Single', 'Double']
  );
  const [facilities, setFacilities] = useState<FacilityKey[]>(
    initialPG?.facilities || ['WiFi', 'Power Backup', 'CCTV', 'RO Water']
  );
  const [photos, setPhotos] = useState<string[]>(initialPG?.photos || []);
  const [coordinates, setCoordinates] = useState<GeoCoordinates>(
    initialPG?.coordinates || LOCATION_PRESETS[0].coordinates
  );
  const [rulesText, setRulesText] = useState(
    initialPG?.rules.join('\n') || 'Biometric entry 24/7\nNo smoking inside rooms'
  );
  const [isActive, setIsActive] = useState(initialPG?.isActive ?? true);
  const [submitting, setSubmitting] = useState(false);
  const [locating, setLocating] = useState(false);

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<PGFormValues>({
    resolver: zodResolver(pgFormSchema) as never,
    defaultValues: {
      title: initialPG?.title || '',
      description: initialPG?.description || '',
      address: initialPG?.address || '',
      area: initialPG?.area || 'Koramangala',
      city: initialPG?.city || 'Bengaluru',
      rentMin: initialPG?.rentMin || 8500,
      rentMax: initialPG?.rentMax || 15000,
      securityDeposit: initialPG?.securityDeposit || 12000,
      noticePeriodDays: initialPG?.noticePeriodDays ?? 30,
    },
  });

  const handlePickPhotos = async () => {
    try {
      const uris = await pickMultiplePropertyImages(6 - photos.length);
      if (uris.length > 0) {
        setPhotos((prev) => [...prev, ...uris].slice(0, 8));
      }
    } catch (err) {
      Alert.alert(
        'Photo Access',
        err instanceof Error ? err.message : 'Unable to pick images.'
      );
    }
  };

  const handleTakePhoto = async () => {
    try {
      const uri = await capturePropertyImage();
      if (uri) {
        setPhotos((prev) => [...prev, uri].slice(0, 8));
      }
    } catch (err) {
      Alert.alert(
        'Camera Access',
        err instanceof Error ? err.message : 'Unable to open camera.'
      );
    }
  };

  const handleDetectGPS = async () => {
    setLocating(true);
    try {
      const res = await detectCurrentLocation();
      setCoordinates(res.coordinates);
      setValue('area', res.area, { shouldValidate: true });
      setValue('city', res.city, { shouldValidate: true });
    } catch (err) {
      Alert.alert(
        'GPS Unavailable',
        err instanceof Error ? err.message : 'Enter area and city manually.'
      );
    } finally {
      setLocating(false);
    }
  };

  const handleGeocodeArea = async () => {
    const area = getValues('area');
    const city = getValues('city');
    setLocating(true);
    try {
      const res = await geocodeAddressQuery(`${area}, ${city}`);
      setCoordinates(res.coordinates);
      Alert.alert(
        'Coordinates Updated',
        `Pinned near ${res.area}, ${res.city} (${res.coordinates.latitude.toFixed(4)}, ${res.coordinates.longitude.toFixed(4)})`
      );
    } catch (err) {
      Alert.alert(
        'Pin Lookup Failed',
        err instanceof Error ? err.message : 'Could not resolve coordinates.'
      );
    } finally {
      setLocating(false);
    }
  };

  const toggleSharing = (type: SharingType) => {
    setSharingTypes((prev) => {
      if (prev.includes(type)) {
        return prev.length > 1 ? prev.filter((x) => x !== type) : prev;
      }
      return [...prev, type];
    });
  };

  const toggleFacility = (key: FacilityKey) => {
    setFacilities((prev) =>
      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
    );
  };

  const buildSharingOptions = (
    types: SharingType[],
    minRent: number,
    maxRent: number
  ): PGSharingOption[] => {
    const ordered: SharingType[] = ['Four+', 'Triple', 'Double', 'Single'];
    const activeOrdered = ordered.filter((t) => types.includes(t));
    if (activeOrdered.length === 1) {
      return [{ type: activeOrdered[0], monthlyRent: minRent, availableBeds: 3 }];
    }
    return activeOrdered.map((t, idx) => {
      const ratio = idx / Math.max(1, activeOrdered.length - 1);
      const rent = Math.round((minRent + (maxRent - minRent) * ratio) / 100) * 100;
      return {
        type: t,
        monthlyRent: rent,
        availableBeds: t === 'Single' ? 2 : 4,
      };
    });
  };

  const submitForm = async (values: PGFormValues) => {
    if (photos.length === 0) {
      Alert.alert(
        'Add Property Photos',
        'Please upload at least one photo (or add sample preview photos) before publishing.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const uploadedPhotos = await uploadPropertyPhotos(ownerId, photos);
      const rules = rulesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      await onSubmitPG({
        title: values.title.trim(),
        description: values.description.trim(),
        address: values.address.trim(),
        area: values.area.trim(),
        city: values.city.trim(),
        coordinates,
        rentMin: values.rentMin,
        rentMax: values.rentMax,
        securityDeposit: values.securityDeposit,
        noticePeriodDays: values.noticePeriodDays,
        gender,
        acType,
        foodPreference,
        sharingTypes,
        sharingOptions: buildSharingOptions(
          sharingTypes,
          values.rentMin,
          values.rentMax
        ),
        facilities,
        photos: uploadedPhotos,
        rules,
        isActive,
      });
    } catch (err) {
      Alert.alert(
        'Save Failed',
        err instanceof Error ? err.message : 'Unable to save PG listing.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1 }}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Multiple Photo Uploader */}
        <AppCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Property Photos ({photos.length}/8)</Text>
          <Text style={styles.sectionHint}>
            Add multiple clear photos of bedrooms, dining area, and facade.
          </Text>

          <View style={styles.photoBtnRow}>
            <View style={{ flex: 1 }}>
              <AppButton
                title="Pick Gallery"
                variant="secondary"
                size="sm"
                icon={<ImagePlus size={15} color={Palette.forest} />}
                onPress={handlePickPhotos}
              />
            </View>
            <View style={{ flex: 1 }}>
              <AppButton
                title="Take Photo"
                variant="outline"
                size="sm"
                icon={<Camera size={15} color={Palette.forest} />}
                onPress={handleTakePhoto}
              />
            </View>
          </View>

          {photos.length === 0 ? (
            <Pressable
              onPress={() => setPhotos(SAMPLE_INTERIOR_PHOTOS)}
              style={styles.sampleBanner}
            >
              <Text style={styles.sampleText}>
                Testing quickly? Tap here to attach 3 sample room photos.
              </Text>
            </Pressable>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.photoStrip}
            >
              {photos.map((uri, idx) => (
                <View key={`${uri}-${idx}`} style={styles.photoTile}>
                  <Image
                    source={{ uri }}
                    style={styles.photoPreview}
                    contentFit="cover"
                  />
                  <Pressable
                    onPress={() =>
                      setPhotos((prev) => prev.filter((_, i) => i !== idx))
                    }
                    style={styles.removePhotoBtn}
                    accessibilityLabel="Remove photo"
                  >
                    <Trash2 size={13} color={Palette.white} />
                  </Pressable>
                </View>
              ))}
            </ScrollView>
          )}
        </AppCard>

        {/* Basic Info */}
        <AppCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Property Details</Text>
          <Controller
            control={control}
            name="title"
            render={({ field: { onChange, onBlur, value } }) => (
              <AppInput
                label="PG Name"
                placeholder="Emerald Haven Residency"
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.title?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, onBlur, value } }) => (
              <AppInput
                label="Description"
                placeholder="Describe room atmosphere, commute access, and dining highlights..."
                multiline
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.description?.message}
              />
            )}
          />
        </AppCard>

        {/* Address & Coordinates */}
        <AppCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Location & Map Pin</Text>
          <Controller
            control={control}
            name="address"
            render={({ field: { onChange, onBlur, value } }) => (
              <AppInput
                label="Street Address"
                placeholder="14th Main Road, 4th Block"
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.address?.message}
              />
            )}
          />
          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="area"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppInput
                    label="Area / Locality"
                    placeholder="Koramangala"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.area?.message}
                  />
                )}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="city"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppInput
                    label="City"
                    placeholder="Bengaluru"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.city?.message}
                  />
                )}
              />
            </View>
          </View>

          <View style={styles.photoBtnRow}>
            <View style={{ flex: 1 }}>
              <AppButton
                title="Use GPS"
                variant="secondary"
                size="sm"
                loading={locating}
                icon={<LocateFixed size={14} color={Palette.forest} />}
                onPress={handleDetectGPS}
              />
            </View>
            <View style={{ flex: 1 }}>
              <AppButton
                title="Pin from Address"
                variant="outline"
                size="sm"
                loading={locating}
                icon={<MapPin size={14} color={Palette.forest} />}
                onPress={handleGeocodeArea}
              />
            </View>
          </View>
          <Text style={styles.coordNote}>
            Map Pin: {coordinates.latitude.toFixed(4)}, {coordinates.longitude.toFixed(4)}
          </Text>
        </AppCard>

        {/* Pricing */}
        <AppCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Rent Range & Terms</Text>
          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="rentMin"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppInput
                    label="Min Monthly Rent (₹)"
                    keyboardType="numeric"
                    value={String(value)}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.rentMin?.message}
                  />
                )}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="rentMax"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppInput
                    label="Max Monthly Rent (₹)"
                    keyboardType="numeric"
                    value={String(value)}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.rentMax?.message}
                  />
                )}
              />
            </View>
          </View>

          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="securityDeposit"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppInput
                    label="Security Deposit (₹)"
                    keyboardType="numeric"
                    value={String(value)}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.securityDeposit?.message}
                  />
                )}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="noticePeriodDays"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppInput
                    label="Notice Period (Days)"
                    keyboardType="numeric"
                    value={String(value)}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.noticePeriodDays?.message}
                  />
                )}
              />
            </View>
          </View>
        </AppCard>

        {/* Accommodation Specs */}
        <AppCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Accommodation & Dining</Text>

          <Text style={styles.fieldLabel}>Resident Category</Text>
          <View style={styles.chipGrid}>
            {GENDERS.map((g) => (
              <Chip
                key={g}
                label={g}
                selected={gender === g}
                onPress={() => setGender(g)}
              />
            ))}
          </View>

          <Text style={styles.fieldLabel}>Air Conditioning</Text>
          <View style={styles.chipGrid}>
            {AC_OPTIONS.map((ac) => (
              <Chip
                key={ac}
                label={ac}
                selected={acType === ac}
                onPress={() => setAcType(ac)}
              />
            ))}
          </View>

          <Text style={styles.fieldLabel}>Food Preferences</Text>
          <View style={styles.chipGrid}>
            {FOOD_OPTIONS.map((food) => (
              <Chip
                key={food}
                label={food}
                selected={foodPreference === food}
                onPress={() => setFoodPreference(food)}
              />
            ))}
          </View>

          <Text style={styles.fieldLabel}>Available Sharing Types</Text>
          <View style={styles.chipGrid}>
            {SHARING_OPTIONS.map((sh) => (
              <Chip
                key={sh}
                label={sh}
                selected={sharingTypes.includes(sh)}
                onPress={() => toggleSharing(sh)}
              />
            ))}
          </View>
        </AppCard>

        {/* Facilities & Rules */}
        <AppCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Facilities & House Rules</Text>
          <View style={styles.chipGrid}>
            {FACILITY_OPTIONS.map((fac) => (
              <Chip
                key={fac.key}
                label={fac.key}
                selected={facilities.includes(fac.key)}
                onPress={() => toggleFacility(fac.key)}
              />
            ))}
          </View>

          <View style={{ marginTop: Spacing.base }}>
            <AppInput
              label="House Rules (one per line)"
              multiline
              value={rulesText}
              onChangeText={setRulesText}
            />
          </View>

          <View style={styles.activeRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.activeTitle}>Publish Listing Immediately</Text>
              <Text style={styles.activeSub}>
                Turn off to save as a paused draft hidden from seekers.
              </Text>
            </View>
            <Switch
              value={isActive}
              onValueChange={setIsActive}
              trackColor={{ false: Palette.borderStrong, true: Palette.forestMuted }}
              thumbColor={isActive ? Palette.forest : '#f4f3f4'}
            />
          </View>
        </AppCard>

        <View style={styles.submitWrap}>
          <AppButton
            title={submitLabel}
            size="lg"
            loading={submitting}
            onPress={handleSubmit(submitForm)}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
  sectionCard: {
    marginBottom: Spacing.base,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: 4,
  },
  sectionHint: {
    ...Typography.caption,
    color: Palette.textSecondary,
    marginBottom: Spacing.md,
  },
  photoBtnRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  sampleBanner: {
    backgroundColor: Palette.forestTint,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.forestMuted,
    padding: Spacing.md,
  },
  sampleText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.forest,
    textAlign: 'center',
  },
  photoStrip: {
    gap: Spacing.sm,
  },
  photoTile: {
    position: 'relative',
  },
  photoPreview: {
    width: 100,
    height: 82,
    borderRadius: Radius.md,
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(197, 48, 48, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  twoCol: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  coordNote: {
    ...Typography.micro,
    marginTop: -4,
  },
  fieldLabel: {
    ...Typography.caption,
    color: Palette.textPrimary,
    fontWeight: '700',
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  activeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
  },
  activeTitle: {
    ...Typography.bodyMedium,
  },
  activeSub: {
    ...Typography.caption,
    color: Palette.textSecondary,
  },
  submitWrap: {
    marginTop: Spacing.sm,
  },
});
