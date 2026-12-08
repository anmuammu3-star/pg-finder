import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { firestoreDb, isFirebaseConfigured } from '@/firebase/config';
import { PGListing } from '@/types';

const FAV_KEY_PREFIX = '@pgfinder_favs_v1_';
const LOCAL_PGS_KEY = '@pgfinder_pgs_v1';

export async function fetchUserFavouriteIds(uid: string): Promise<string[]> {
  if (isFirebaseConfigured && firestoreDb) {
    const snap = await getDocs(collection(firestoreDb, 'users', uid, 'favourites'));
    return snap.docs.map((d) => d.id);
  }

  const raw = await AsyncStorage.getItem(`${FAV_KEY_PREFIX}${uid}`);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

/**
 * Toggles a PG in the user's private favourites subcollection and updates ONLY
 * the aggregate favouriteCount on the PG document so owners never see user details.
 */
export async function toggleUserFavourite(
  uid: string,
  pgId: string,
  currentlyFavourited: boolean
): Promise<{ nextIds: string[]; delta: number }> {
  const delta = currentlyFavourited ? -1 : 1;

  if (isFirebaseConfigured && firestoreDb) {
    const favRef = doc(firestoreDb, 'users', uid, 'favourites', pgId);
    const pgRef = doc(firestoreDb, 'pgs', pgId);

    if (currentlyFavourited) {
      await deleteDoc(favRef);
    } else {
      await setDoc(favRef, { pgId, savedAt: new Date().toISOString() });
    }

    await updateDoc(pgRef, {
      favouriteCount: increment(delta),
      updatedAt: new Date().toISOString(),
    });

    const nextIds = await fetchUserFavouriteIds(uid);
    return { nextIds, delta };
  }

  const existing = await fetchUserFavouriteIds(uid);
  const nextIds = currentlyFavourited
    ? existing.filter((id) => id !== pgId)
    : Array.from(new Set([...existing, pgId]));
  await AsyncStorage.setItem(`${FAV_KEY_PREFIX}${uid}`, JSON.stringify(nextIds));

  // Update aggregate favouriteCount on local PG listing
  const pgsRaw = await AsyncStorage.getItem(LOCAL_PGS_KEY);
  if (pgsRaw) {
    const pgs: PGListing[] = JSON.parse(pgsRaw);
    const updated = pgs.map((pg) =>
      pg.id === pgId
        ? { ...pg, favouriteCount: Math.max(0, pg.favouriteCount + delta) }
        : pg
    );
    await AsyncStorage.setItem(LOCAL_PGS_KEY, JSON.stringify(updated));
  }

  return { nextIds, delta };
}
