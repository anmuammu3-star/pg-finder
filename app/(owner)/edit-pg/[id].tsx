import { useLocalSearchParams, useRouter } from 'expo-router';
import { Building2 } from 'lucide-react-native';
import React from 'react';
import { Alert, SafeAreaView, StyleSheet } from 'react-native';
import { EmptyState } from '@/components/ui/EmptyState';
import { Palette } from '@/constants/theme';
import { PGForm } from '@/features/owner/PGForm';
import { useAppStore } from '@/store/useAppStore';

export default function EditPGScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const ownerPgs = useAppStore((s) => s.ownerPgs);
  const editPG = useAppStore((s) => s.editPG);

  const pg = ownerPgs.find((p) => p.id === id);

  if (!user || !pg) {
    return (
      <SafeAreaView style={styles.root}>
        <EmptyState
          icon={<Building2 size={28} color={Palette.forest} />}
          title="PG listing not found"
          subtitle="You can only edit PG listings that belong to your owner account."
          actionLabel="Back to Dashboard"
          onAction={() => router.replace('/(owner)/dashboard')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <PGForm
        ownerId={user.uid}
        initialPG={pg}
        submitLabel="Save Listing Changes"
        onSubmitPG={async (payload) => {
          await editPG(pg.id, payload);
          Alert.alert('Listing Updated', `"${payload.title}" has been updated.`);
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
});
