import { create } from 'zustand';
import { LOCATION_PRESETS } from '@/constants/options';
import {
  loginWithEmail,
  logoutAccount,
  restoreSession,
  signupAccount,
} from '@/services/authService';
import {
  fetchUserFavouriteIds,
  toggleUserFavourite,
} from '@/services/favouriteService';
import {
  loadInAppNotifications,
  markAllNotificationsRead,
  notifyNewPGAdded,
  registerForPushNotificationsAsync,
  scheduleDailyQuoteNotification,
} from '@/services/notificationService';
import {
  CreatePGInput,
  createPGListing,
  deletePGListing,
  fetchAllActivePGs,
  fetchOwnerPGs,
  updatePGListing,
} from '@/services/pgService';
import { updateOwnUserProfile } from '@/services/userService';
import { syncAndroidHomeWidget } from '@/services/widgetService';
import {
  AppUserProfile,
  DailyQuote,
  GeoCoordinates,
  InAppNotification,
  NotificationSettings,
  PGFilterState,
  PGListing,
  UserPreferences,
  UserRole,
} from '@/types';
import { getDailyQuote, getNextQuote } from '@/utils/quotes';
import { computeSmartMatch, DEFAULT_USER_PREFERENCES } from '@/utils/smartMatch';

export const DEFAULT_FILTERS: PGFilterState = {
  searchQuery: '',
  gender: 'All',
  acType: 'All',
  foodPreference: 'All',
  sharingTypes: [],
  budgetMax: 25000,
  facilities: [],
  sortBy: 'match',
};

interface AppState {
  user: AppUserProfile | null;
  authInitialized: boolean;
  selectedRoleDraft: UserRole;
  pgs: PGListing[];
  ownerPgs: PGListing[];
  favouriteIds: string[];
  compareIds: string[];
  filters: PGFilterState;
  dailyQuote: DailyQuote;
  notifications: InAppNotification[];
  isLoadingPGs: boolean;
  errorMessage: string | null;

  setSelectedRoleDraft: (role: UserRole) => void;
  bootstrapApp: () => Promise<void>;
  login: (email: string, password: string) => Promise<AppUserProfile>;
  signup: (params: {
    role: UserRole;
    fullName: string;
    email: string;
    phone: string;
    password: string;
    city: string;
    area?: string;
    businessName?: string;
  }) => Promise<AppUserProfile>;
  logout: () => Promise<void>;
  refreshPGs: () => Promise<void>;
  refreshOwnerPGs: () => Promise<void>;
  toggleFavourite: (pgId: string) => Promise<void>;
  toggleCompare: (pgId: string) => { added: boolean; limitReached?: boolean };
  clearCompare: () => void;
  setFilters: (patch: Partial<PGFilterState>) => void;
  resetFilters: () => void;
  updateProfile: (updates: Partial<AppUserProfile>) => Promise<void>;
  updateLocation: (area: string, city: string, coordinates: GeoCoordinates) => Promise<void>;
  updatePreferences: (preferences: UserPreferences) => Promise<void>;
  updateNotificationSettings: (settings: NotificationSettings) => Promise<void>;
  createPG: (input: Omit<CreatePGInput, 'ownerId' | 'ownerDisplayName' | 'ownerContactPhone'>) => Promise<PGListing>;
  editPG: (pgId: string, updates: Partial<PGListing>) => Promise<PGListing>;
  removePG: (pgId: string) => Promise<void>;
  cycleQuote: () => void;
  markNotificationsRead: () => Promise<void>;
  syncWidget: () => Promise<void>;
}

export const useAppStore = create<AppState>()((set, get) => ({
  user: null,
  authInitialized: false,
  selectedRoleDraft: 'user',
  pgs: [],
  ownerPgs: [],
  favouriteIds: [],
  compareIds: [],
  filters: DEFAULT_FILTERS,
  dailyQuote: getDailyQuote(),
  notifications: [],
  isLoadingPGs: false,
  errorMessage: null,

  setSelectedRoleDraft: (role) => set({ selectedRoleDraft: role }),

  bootstrapApp: async () => {
    try {
      const [restoredUser, notifs] = await Promise.all([
        restoreSession(),
        loadInAppNotifications(),
      ]);
      set({
        user: restoredUser,
        notifications: notifs,
        authInitialized: true,
      });

      if (restoredUser) {
        await registerForPushNotificationsAsync(restoredUser.uid);
        await scheduleDailyQuoteNotification(
          restoredUser.notificationSettings.dailyQuoteHour,
          restoredUser.notificationSettings.dailyQuoteMinute,
          restoredUser.notificationSettings.dailyQuoteEnabled
        );

        if (restoredUser.role === 'user') {
          await get().refreshPGs();
          const favs = await fetchUserFavouriteIds(restoredUser.uid);
          set({ favouriteIds: favs });
        } else {
          await get().refreshOwnerPGs();
        }
        await get().syncWidget();
      }
    } catch (err) {
      set({
        authInitialized: true,
        errorMessage: err instanceof Error ? err.message : 'Failed to initialize session.',
      });
    }
  },

  login: async (email, password) => {
    const profile = await loginWithEmail(email, password);
    set({ user: profile, errorMessage: null });

    await registerForPushNotificationsAsync(profile.uid);
    await scheduleDailyQuoteNotification(
      profile.notificationSettings.dailyQuoteHour,
      profile.notificationSettings.dailyQuoteMinute,
      profile.notificationSettings.dailyQuoteEnabled
    );

    if (profile.role === 'user') {
      const [pgs, favs] = await Promise.all([
        fetchAllActivePGs(),
        fetchUserFavouriteIds(profile.uid),
      ]);
      set({ pgs, favouriteIds: favs });
    } else {
      const ownerPgs = await fetchOwnerPGs(profile.uid);
      set({ ownerPgs });
    }
    await get().syncWidget();
    return profile;
  },

  signup: async (params) => {
    const profile = await signupAccount(params);
    set({ user: profile, favouriteIds: [], compareIds: [], errorMessage: null });

    await registerForPushNotificationsAsync(profile.uid);
    await scheduleDailyQuoteNotification(
      profile.notificationSettings.dailyQuoteHour,
      profile.notificationSettings.dailyQuoteMinute,
      profile.notificationSettings.dailyQuoteEnabled
    );

    if (profile.role === 'user') {
      await get().refreshPGs();
    } else {
      await get().refreshOwnerPGs();
    }
    await get().syncWidget();
    return profile;
  },

  logout: async () => {
    await logoutAccount();
    set({
      user: null,
      favouriteIds: [],
      compareIds: [],
      ownerPgs: [],
      filters: DEFAULT_FILTERS,
    });
  },

  refreshPGs: async () => {
    set({ isLoadingPGs: true, errorMessage: null });
    try {
      const pgs = await fetchAllActivePGs();
      set({ pgs, isLoadingPGs: false });
      await get().syncWidget();
    } catch (err) {
      set({
        isLoadingPGs: false,
        errorMessage: err instanceof Error ? err.message : 'Unable to load PGs.',
      });
    }
  },

  refreshOwnerPGs: async () => {
    const user = get().user;
    if (!user || user.role !== 'owner') return;
    set({ isLoadingPGs: true, errorMessage: null });
    try {
      const ownerPgs = await fetchOwnerPGs(user.uid);
      set({ ownerPgs, isLoadingPGs: false });
    } catch (err) {
      set({
        isLoadingPGs: false,
        errorMessage: err instanceof Error ? err.message : 'Unable to load your PGs.',
      });
    }
  },

  toggleFavourite: async (pgId) => {
    const user = get().user;
    if (!user || user.role !== 'user') return;

    const prevIds = get().favouriteIds;
    const isFav = prevIds.includes(pgId);
    const optimisticIds = isFav
      ? prevIds.filter((id) => id !== pgId)
      : [...prevIds, pgId];
    const delta = isFav ? -1 : 1;

    set((state) => ({
      favouriteIds: optimisticIds,
      pgs: state.pgs.map((pg) =>
        pg.id === pgId
          ? { ...pg, favouriteCount: Math.max(0, pg.favouriteCount + delta) }
          : pg
      ),
    }));

    try {
      const { nextIds } = await toggleUserFavourite(user.uid, pgId, isFav);
      set({ favouriteIds: nextIds });
      await get().syncWidget();
    } catch {
      // Revert optimistic update on failure
      set((state) => ({
        favouriteIds: prevIds,
        pgs: state.pgs.map((pg) =>
          pg.id === pgId
            ? { ...pg, favouriteCount: Math.max(0, pg.favouriteCount - delta) }
            : pg
        ),
      }));
    }
  },

  toggleCompare: (pgId) => {
    const current = get().compareIds;
    if (current.includes(pgId)) {
      set({ compareIds: current.filter((id) => id !== pgId) });
      return { added: false };
    }
    if (current.length >= 3) {
      return { added: false, limitReached: true };
    }
    set({ compareIds: [...current, pgId] });
    return { added: true };
  },

  clearCompare: () => set({ compareIds: [] }),

  setFilters: (patch) =>
    set((state) => ({
      filters: { ...state.filters, ...patch },
    })),

  resetFilters: () => set({ filters: DEFAULT_FILTERS }),

  updateProfile: async (updates) => {
    const user = get().user;
    if (!user) return;
    const updated = await updateOwnUserProfile(user.uid, updates);
    set({ user: updated });
    await get().syncWidget();
  },

  updateLocation: async (area, city, coordinates) => {
    const user = get().user;
    if (!user) return;
    const updated = await updateOwnUserProfile(user.uid, {
      area,
      city,
      coordinates,
    });
    set({ user: updated });
    await get().syncWidget();
  },

  updatePreferences: async (preferences) => {
    const user = get().user;
    if (!user) return;
    const updated = await updateOwnUserProfile(user.uid, { preferences });
    set({ user: updated });
    await get().syncWidget();
  },

  updateNotificationSettings: async (notificationSettings) => {
    const user = get().user;
    if (!user) return;
    const updated = await updateOwnUserProfile(user.uid, {
      notificationSettings,
    });
    set({ user: updated });
    await scheduleDailyQuoteNotification(
      notificationSettings.dailyQuoteHour,
      notificationSettings.dailyQuoteMinute,
      notificationSettings.dailyQuoteEnabled
    );
  },

  createPG: async (input) => {
    const user = get().user;
    if (!user || user.role !== 'owner') {
      throw new Error('Only PG owners can create listings.');
    }
    const created = await createPGListing({
      ...input,
      ownerId: user.uid,
      ownerDisplayName: user.businessName || user.fullName,
      ownerContactPhone: user.phone,
    });
    const notif = await notifyNewPGAdded(created);
    set((state) => ({
      ownerPgs: [created, ...state.ownerPgs],
      pgs: created.isActive ? [created, ...state.pgs] : state.pgs,
      notifications: [notif, ...state.notifications],
    }));
    await get().syncWidget();
    return created;
  },

  editPG: async (pgId, updates) => {
    const user = get().user;
    if (!user || user.role !== 'owner') {
      throw new Error('Only PG owners can edit listings.');
    }
    const updated = await updatePGListing(pgId, user.uid, updates);
    set((state) => ({
      ownerPgs: state.ownerPgs.map((p) => (p.id === pgId ? updated : p)),
      pgs: state.pgs.map((p) => (p.id === pgId ? updated : p)),
    }));
    return updated;
  },

  removePG: async (pgId) => {
    const user = get().user;
    if (!user || user.role !== 'owner') {
      throw new Error('Only PG owners can remove listings.');
    }
    await deletePGListing(pgId, user.uid);
    set((state) => ({
      ownerPgs: state.ownerPgs.filter((p) => p.id !== pgId),
      pgs: state.pgs.filter((p) => p.id !== pgId),
    }));
  },

  cycleQuote: () => {
    const next = getNextQuote(get().dailyQuote.id);
    set({ dailyQuote: next });
    get().syncWidget();
  },

  markNotificationsRead: async () => {
    const updated = await markAllNotificationsRead();
    set({ notifications: updated });
  },

  syncWidget: async () => {
    const { dailyQuote, pgs, user, favouriteIds } = get();
    const coords = user?.coordinates || LOCATION_PRESETS[0].coordinates;
    const city = user?.city || LOCATION_PRESETS[0].city;
    const prefs = user?.preferences || DEFAULT_USER_PREFERENCES;

    let topPg: PGListing | undefined;
    let topMatch;
    if (pgs.length > 0) {
      const ranked = pgs
        .map((pg) => ({
          pg,
          match: computeSmartMatch(pg, coords, city, prefs),
        }))
        .sort((a, b) => b.match.totalScore - a.match.totalScore);
      topPg = ranked[0].pg;
      topMatch = ranked[0].match;
    }

    await syncAndroidHomeWidget({
      quote: dailyQuote,
      topPg,
      topMatch,
      favouritesCount: favouriteIds.length,
    });
  },
}));
