export type UserRole = 'user' | 'owner';

export type GenderType = 'Boys' | 'Girls' | 'Unisex';
export type ACPreference = 'AC' | 'Non-AC' | 'Both';
export type FoodPreference = 'Veg' | 'Non-Veg' | 'Both' | 'No Food';
export type SharingType = 'Single' | 'Double' | 'Triple' | 'Four+';

export type FacilityKey =
  | 'WiFi'
  | 'Laundry'
  | 'Power Backup'
  | 'CCTV'
  | 'Parking'
  | 'Gym'
  | 'Housekeeping'
  | 'Attached Bath'
  | 'RO Water'
  | 'Biometric Entry'
  | 'Study Desk'
  | 'Refrigerator';

export interface GeoCoordinates {
  latitude: number;
  longitude: number;
}

export interface UserPreferences {
  budgetMin: number;
  budgetMax: number;
  preferredGender: GenderType;
  acPreference: ACPreference;
  foodPreference: FoodPreference;
  preferredSharing: SharingType[];
  mustHaveFacilities: FacilityKey[];
}

export interface NotificationSettings {
  newPgAlerts: boolean;
  dailyQuoteEnabled: boolean;
  dailyQuoteHour: number; // 0-23
  dailyQuoteMinute: number; // 0-59
}

export interface AppUserProfile {
  uid: string;
  role: UserRole;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  area: string;
  coordinates: GeoCoordinates;
  avatarUrl?: string;
  // User-specific preference fields (not visible to PG owners)
  preferences?: UserPreferences;
  notificationSettings: NotificationSettings;
  // Owner-specific business fields
  businessName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PGSharingOption {
  type: SharingType;
  monthlyRent: number;
  availableBeds: number;
}

export interface PGListing {
  id: string;
  ownerId: string;
  ownerDisplayName: string; // Brand or property manager label only
  ownerContactPhone: string;
  title: string;
  description: string;
  address: string;
  area: string;
  city: string;
  coordinates: GeoCoordinates;
  rentMin: number;
  rentMax: number;
  securityDeposit: number;
  noticePeriodDays: number;
  gender: GenderType;
  acType: ACPreference;
  foodPreference: FoodPreference;
  sharingTypes: SharingType[];
  sharingOptions: PGSharingOption[];
  facilities: FacilityKey[];
  photos: string[];
  rules: string[];
  isActive: boolean;
  // Privacy-safe aggregate metric only (owners never see user identities)
  favouriteCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PGFilterState {
  searchQuery: string;
  gender: GenderType | 'All';
  acType: ACPreference | 'All';
  foodPreference: FoodPreference | 'All';
  sharingTypes: SharingType[];
  budgetMax: number;
  facilities: FacilityKey[];
  sortBy: 'match' | 'rent_asc' | 'rent_desc' | 'distance' | 'popular';
}

export interface SmartMatchCriterion {
  key: 'budget' | 'location' | 'gender_sharing' | 'ac_food' | 'facilities';
  label: string;
  score: number;
  maxScore: number;
  explanation: string;
  matched: boolean;
}

export interface SmartMatchResult {
  totalScore: number; // 0-100
  tier: 'Perfect Match' | 'Great Match' | 'Good Fit' | 'Partial Match';
  summary: string;
  criteria: SmartMatchCriterion[];
}

export interface DailyQuote {
  id: string;
  text: string;
  author: string;
  category: 'Focus' | 'Home' | 'Growth' | 'Resilience' | 'Community';
}

export interface InAppNotification {
  id: string;
  title: string;
  body: string;
  type: 'new_pg' | 'daily_quote' | 'system';
  pgId?: string;
  createdAt: string;
  read: boolean;
}

export interface SavedLocationPreset {
  id: string;
  label: string;
  area: string;
  city: string;
  coordinates: GeoCoordinates;
}
