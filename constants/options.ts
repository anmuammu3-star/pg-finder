import { FacilityKey, SavedLocationPreset } from '@/types';

export const FACILITY_OPTIONS: { key: FacilityKey; label: string; iconName: string }[] = [
  { key: 'WiFi', label: 'High-Speed WiFi', iconName: 'Wifi' },
  { key: 'Laundry', label: 'Laundry / Washing', iconName: 'Shirt' },
  { key: 'Power Backup', label: '24/7 Power Backup', iconName: 'Zap' },
  { key: 'CCTV', label: 'CCTV Surveillance', iconName: 'Camera' },
  { key: 'Parking', label: '2-Wheeler Parking', iconName: 'Bike' },
  { key: 'Gym', label: 'Fitness Corner', iconName: 'Dumbbell' },
  { key: 'Housekeeping', label: 'Daily Housekeeping', iconName: 'Sparkles' },
  { key: 'Attached Bath', label: 'Attached Bathroom', iconName: 'Bath' },
  { key: 'RO Water', label: 'RO Drinking Water', iconName: 'Droplets' },
  { key: 'Biometric Entry', label: 'Biometric Access', iconName: 'Fingerprint' },
  { key: 'Study Desk', label: 'Dedicated Study Desk', iconName: 'BookOpen' },
  { key: 'Refrigerator', label: 'Common Refrigerator', iconName: 'Snowflake' },
];

export const LOCATION_PRESETS: SavedLocationPreset[] = [
  {
    id: 'blr-koramangala',
    label: 'Koramangala, Bengaluru',
    area: 'Koramangala',
    city: 'Bengaluru',
    coordinates: { latitude: 12.9352, longitude: 77.6245 },
  },
  {
    id: 'blr-indiranagar',
    label: 'Indiranagar, Bengaluru',
    area: 'Indiranagar',
    city: 'Bengaluru',
    coordinates: { latitude: 12.9784, longitude: 77.6408 },
  },
  {
    id: 'blr-hsr',
    label: 'HSR Layout, Bengaluru',
    area: 'HSR Layout',
    city: 'Bengaluru',
    coordinates: { latitude: 12.9121, longitude: 77.6446 },
  },
  {
    id: 'blr-whitefield',
    label: 'Whitefield, Bengaluru',
    area: 'Whitefield',
    city: 'Bengaluru',
    coordinates: { latitude: 12.9698, longitude: 77.75 },
  },
  {
    id: 'hyd-madhapur',
    label: 'Madhapur, Hyderabad',
    area: 'Madhapur',
    city: 'Hyderabad',
    coordinates: { latitude: 17.4483, longitude: 78.3915 },
  },
  {
    id: 'pune-hinjewadi',
    label: 'Hinjewadi, Pune',
    area: 'Hinjewadi',
    city: 'Pune',
    coordinates: { latitude: 18.5913, longitude: 73.7389 },
  },
  {
    id: 'bom-andheri',
    label: 'Andheri West, Mumbai',
    area: 'Andheri West',
    city: 'Mumbai',
    coordinates: { latitude: 19.1363, longitude: 72.8277 },
  },
  {
    id: 'del-hauzkhas',
    label: 'Hauz Khas, New Delhi',
    area: 'Hauz Khas',
    city: 'New Delhi',
    coordinates: { latitude: 28.5494, longitude: 77.2001 },
  },
];
