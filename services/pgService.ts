import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { firestoreDb, isFirebaseConfigured } from '@/firebase/config';
import { PGListing } from '@/types';
import { SEED_PG_LISTINGS } from '@/utils/seedData';

const LOCAL_PGS_KEY = '@pgfinder_pgs_v1';

async function readLocalPGs(): Promise<PGListing[]> {
  const raw = await AsyncStorage.getItem(LOCAL_PGS_KEY);
  if (!raw) {
    await AsyncStorage.setItem(LOCAL_PGS_KEY, JSON.stringify(SEED_PG_LISTINGS));
    return SEED_PG_LISTINGS;
  }
  try {
    return JSON.parse(raw) as PGListing[];
  } catch {
    return SEED_PG_LISTINGS;
  }
}

async function writeLocalPGs(list: PGListing[]): Promise<void> {
  await AsyncStorage.setItem(LOCAL_PGS_KEY, JSON.stringify(list));
}

export async function fetchAllActivePGs(): Promise<PGListing[]> {
  if (isFirebaseConfigured && firestoreDb) {
    const q = query(
      collection(firestoreDb, 'pgs'),
      where('isActive', '==', true),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as PGListing), id: d.id }));
  }

  const all = await readLocalPGs();
  return all
    .filter((pg) => pg.isActive)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function fetchOwnerPGs(ownerId: string): Promise<PGListing[]> {
  if (isFirebaseConfigured && firestoreDb) {
    const q = query(
      collection(firestoreDb, 'pgs'),
      where('ownerId', '==', ownerId),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as PGListing), id: d.id }));
  }

  const all = await readLocalPGs();
  return all
    .filter((pg) => pg.ownerId === ownerId)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function fetchPGById(pgId: string): Promise<PGListing | null> {
  if (isFirebaseConfigured && firestoreDb) {
    const snap = await getDoc(doc(firestoreDb, 'pgs', pgId));
    return snap.exists() ? ({ ...(snap.data() as PGListing), id: snap.id }) : null;
  }

  const all = await readLocalPGs();
  return all.find((pg) => pg.id === pgId) ?? null;
}

export type CreatePGInput = Omit<
  PGListing,
  'id' | 'favouriteCount' | 'createdAt' | 'updatedAt'
>;

export async function createPGListing(input: CreatePGInput): Promise<PGListing> {
  const now = new Date().toISOString();
  const basePayload: Omit<PGListing, 'id'> = {
    ...input,
    favouriteCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  if (isFirebaseConfigured && firestoreDb) {
    const docRef = await addDoc(collection(firestoreDb, 'pgs'), basePayload);
    return { id: docRef.id, ...basePayload };
  }

  const all = await readLocalPGs();
  const created: PGListing = {
    id: `pg-${Date.now()}`,
    ...basePayload,
  };
  await writeLocalPGs([created, ...all]);
  return created;
}

export async function updatePGListing(
  pgId: string,
  ownerId: string,
  updates: Partial<Omit<PGListing, 'id' | 'ownerId' | 'favouriteCount' | 'createdAt'>>
): Promise<PGListing> {
  const payload = {
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && firestoreDb) {
    const ref = doc(firestoreDb, 'pgs', pgId);
    const existing = await getDoc(ref);
    if (!existing.exists()) throw new Error('PG listing not found.');
    if ((existing.data() as PGListing).ownerId !== ownerId) {
      throw new Error('Unauthorized: You can only edit your own PG listings.');
    }
    await updateDoc(ref, payload);
    const refreshed = await getDoc(ref);
    return { ...(refreshed.data() as PGListing), id: refreshed.id };
  }

  const all = await readLocalPGs();
  const idx = all.findIndex((pg) => pg.id === pgId);
  if (idx === -1) throw new Error('PG listing not found.');
  if (all[idx].ownerId !== ownerId) {
    throw new Error('Unauthorized: You can only edit your own PG listings.');
  }
  const updated: PGListing = { ...all[idx], ...payload };
  all[idx] = updated;
  await writeLocalPGs(all);
  return updated;
}

export async function deletePGListing(pgId: string, ownerId: string): Promise<void> {
  if (isFirebaseConfigured && firestoreDb) {
    const ref = doc(firestoreDb, 'pgs', pgId);
    const existing = await getDoc(ref);
    if (!existing.exists()) return;
    if ((existing.data() as PGListing).ownerId !== ownerId) {
      throw new Error('Unauthorized: You can only delete your own PG listings.');
    }
    await deleteDoc(ref);
    return;
  }

  const all = await readLocalPGs();
  const target = all.find((pg) => pg.id === pgId);
  if (target && target.ownerId !== ownerId) {
    throw new Error('Unauthorized: You can only delete your own PG listings.');
  }
  await writeLocalPGs(all.filter((pg) => pg.id !== pgId));
}
