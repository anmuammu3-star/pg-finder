import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  firebaseAuth,
  firestoreDb,
  isFirebaseConfigured,
} from '@/firebase/config';
import { LOCATION_PRESETS } from '@/constants/options';
import { AppUserProfile, UserRole } from '@/types';
import { DEFAULT_USER_PREFERENCES } from '@/utils/smartMatch';

const LOCAL_ACCOUNTS_KEY = '@pgfinder_local_accounts_v1';
const LOCAL_SESSION_KEY = '@pgfinder_local_session_uid_v1';

interface LocalAccountRecord {
  password: string;
  profile: AppUserProfile;
}

const DEFAULT_LOCATION = LOCATION_PRESETS[0];

const DEMO_ACCOUNTS: LocalAccountRecord[] = [
  {
    password: 'Password@123',
    profile: {
      uid: 'demo-seeker-1',
      role: 'user',
      fullName: 'Aarav Menon',
      email: 'seeker@pgfinder.demo',
      phone: '+91 98450 22334',
      city: DEFAULT_LOCATION.city,
      area: DEFAULT_LOCATION.area,
      coordinates: DEFAULT_LOCATION.coordinates,
      preferences: DEFAULT_USER_PREFERENCES,
      notificationSettings: {
        newPgAlerts: true,
        dailyQuoteEnabled: true,
        dailyQuoteHour: 8,
        dailyQuoteMinute: 30,
      },
      createdAt: '2026-11-15T08:00:00.000Z',
      updatedAt: '2026-12-01T08:00:00.000Z',
    },
  },
  {
    password: 'Password@123',
    profile: {
      uid: 'demo-owner-1',
      role: 'owner',
      fullName: 'Vikram Rao',
      email: 'owner@pgfinder.demo',
      phone: '+91 98450 11223',
      businessName: 'Emerald Living Co.',
      city: DEFAULT_LOCATION.city,
      area: DEFAULT_LOCATION.area,
      coordinates: DEFAULT_LOCATION.coordinates,
      notificationSettings: {
        newPgAlerts: true,
        dailyQuoteEnabled: true,
        dailyQuoteHour: 8,
        dailyQuoteMinute: 30,
      },
      createdAt: '2026-11-10T08:00:00.000Z',
      updatedAt: '2026-12-01T08:00:00.000Z',
    },
  },
];

async function getLocalAccounts(): Promise<LocalAccountRecord[]> {
  const raw = await AsyncStorage.getItem(LOCAL_ACCOUNTS_KEY);
  if (!raw) {
    await AsyncStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(DEMO_ACCOUNTS));
    return DEMO_ACCOUNTS;
  }
  try {
    return JSON.parse(raw) as LocalAccountRecord[];
  } catch {
    return DEMO_ACCOUNTS;
  }
}

async function saveLocalAccounts(accounts: LocalAccountRecord[]): Promise<void> {
  await AsyncStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
}

export async function loginWithEmail(
  email: string,
  password: string
): Promise<AppUserProfile> {
  const normalizedEmail = email.trim().toLowerCase();

  if (isFirebaseConfigured && firebaseAuth && firestoreDb) {
    const credential = await signInWithEmailAndPassword(
      firebaseAuth,
      normalizedEmail,
      password
    );
    const snap = await getDoc(doc(firestoreDb, 'users', credential.user.uid));
    if (!snap.exists()) {
      throw new Error('User profile missing in Firestore. Please contact support.');
    }
    return snap.data() as AppUserProfile;
  }

  const accounts = await getLocalAccounts();
  const match = accounts.find(
    (item) => item.profile.email.toLowerCase() === normalizedEmail
  );
  if (!match || match.password !== password) {
    throw new Error('Invalid email or password.');
  }
  await AsyncStorage.setItem(LOCAL_SESSION_KEY, match.profile.uid);
  return match.profile;
}

export async function signupAccount(params: {
  role: UserRole;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  city: string;
  area?: string;
  businessName?: string;
}): Promise<AppUserProfile> {
  const normalizedEmail = params.email.trim().toLowerCase();
  const now = new Date().toISOString();
  const preset =
    LOCATION_PRESETS.find(
      (loc) => loc.city.toLowerCase() === params.city.trim().toLowerCase()
    ) || DEFAULT_LOCATION;

  const baseProfile: Omit<AppUserProfile, 'uid'> = {
    role: params.role,
    fullName: params.fullName.trim(),
    email: normalizedEmail,
    phone: params.phone.trim(),
    city: params.city.trim() || preset.city,
    area: params.area?.trim() || preset.area,
    coordinates: preset.coordinates,
    ...(params.role === 'user'
      ? { preferences: DEFAULT_USER_PREFERENCES }
      : { businessName: params.businessName?.trim() || `${params.fullName.trim()} Stays` }),
    notificationSettings: {
      newPgAlerts: true,
      dailyQuoteEnabled: true,
      dailyQuoteHour: 8,
      dailyQuoteMinute: 30,
    },
    createdAt: now,
    updatedAt: now,
  };

  if (isFirebaseConfigured && firebaseAuth && firestoreDb) {
    const credential = await createUserWithEmailAndPassword(
      firebaseAuth,
      normalizedEmail,
      params.password
    );
    const profile: AppUserProfile = {
      uid: credential.user.uid,
      ...baseProfile,
    };
    await setDoc(doc(firestoreDb, 'users', profile.uid), profile);
    return profile;
  }

  const accounts = await getLocalAccounts();
  if (accounts.some((a) => a.profile.email.toLowerCase() === normalizedEmail)) {
    throw new Error('An account with this email already exists.');
  }
  const uid = `local-${params.role}-${Date.now()}`;
  const profile: AppUserProfile = { uid, ...baseProfile };
  accounts.push({ password: params.password, profile });
  await saveLocalAccounts(accounts);
  await AsyncStorage.setItem(LOCAL_SESSION_KEY, uid);
  return profile;
}

export async function logoutAccount(): Promise<void> {
  if (isFirebaseConfigured && firebaseAuth) {
    await signOut(firebaseAuth);
    return;
  }
  await AsyncStorage.removeItem(LOCAL_SESSION_KEY);
}

export async function restoreSession(): Promise<AppUserProfile | null> {
  if (isFirebaseConfigured && firebaseAuth && firestoreDb) {
    return new Promise((resolve) => {
      const unsub = onAuthStateChanged(firebaseAuth!, async (fbUser) => {
        unsub();
        if (!fbUser) {
          resolve(null);
          return;
        }
        try {
          const snap = await getDoc(doc(firestoreDb!, 'users', fbUser.uid));
          resolve(snap.exists() ? (snap.data() as AppUserProfile) : null);
        } catch {
          resolve(null);
        }
      });
    });
  }

  const uid = await AsyncStorage.getItem(LOCAL_SESSION_KEY);
  if (!uid) return null;
  const accounts = await getLocalAccounts();
  return accounts.find((a) => a.profile.uid === uid)?.profile ?? null;
}
