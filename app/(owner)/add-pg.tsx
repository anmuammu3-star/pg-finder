import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { Palette, Spacing, Typography } from '@/constants/theme';
import { PGForm } from '@/features/owner/PGForm';
import { useAppStore } from '@/store/useAppStore';

export default function AddPGScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const createPG = useAppStore((s) => s.createPG);

  if (!user) return null;

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>Add New PG</Text>
        <Text style={styles.subtitle}>
          Publish complete rent, room sharing, and facility details
        </Text>
      </View>

      <PGForm
        ownerId={user.uid}
        submitLabel="Publish PG Listing"
        onSubmitPG={async (payload) => {
          await createPG(payload);
          Alert.alert(
            'PG Published',
            'Your property is now live and seekers have been alerted.'
          );
          router.replace('/(owner)/dashboard');
        }}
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
});
