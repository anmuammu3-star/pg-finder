import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { firestoreDb, isFirebaseConfigured } from '@/firebase/config';
import { AppUserProfile } from '@/types';

const LOCAL_ACCOUNTS_KEY = '@pgfinder_local_accounts_v1';

interface LocalAccountRecord {
  password: string;
  profile: AppUserProfile;
}

/**
 * Updates ONLY the authenticated user's own profile document.
 * Owners never query or access any other user's personal details.
 */
export async function updateOwnUserProfile(
  uid: string,
  updates: Partial<AppUserProfile>
): Promise<AppUserProfile> {
  const payload = {
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && firestoreDb) {
    const userRef = doc(firestoreDb, 'users', uid);
    await updateDoc(userRef, payload);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      throw new Error('Profile not found.');
    }
    return snap.data() as AppUserProfile;
  }

  const raw = await AsyncStorage.getItem(LOCAL_ACCOUNTS_KEY);
  const accounts: LocalAccountRecord[] = raw ? JSON.parse(raw) : [];
  const idx = accounts.findIndex((item) => item.profile.uid === uid);
  if (idx === -1) {
    throw new Error('Local user profile not found.');
  }
  const updatedProfile: AppUserProfile = {
    ...accounts[idx].profile,
    ...payload,
  };
  accounts[idx] = { ...accounts[idx], profile: updatedProfile };
  await AsyncStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
  return updatedProfile;
}
