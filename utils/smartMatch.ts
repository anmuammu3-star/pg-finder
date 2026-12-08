import {
  GeoCoordinates,
  PGListing,
  SmartMatchCriterion,
  SmartMatchResult,
  UserPreferences,
} from '@/types';

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  budgetMin: 6000,
  budgetMax: 14000,
  preferredGender: 'Unisex',
  acPreference: 'Both',
  foodPreference: 'Both',
  preferredSharing: ['Single', 'Double'],
  mustHaveFacilities: ['WiFi', 'Power Backup', 'RO Water', 'CCTV'],
};

/**
 * Haversine distance between two coordinates in kilometers.
 */
export function calculateDistanceKm(a: GeoCoordinates, b: GeoCoordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Math.round(R * c * 10) / 10;
}

export function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

/**
 * Original Creative Feature: Smart PG Match Score
 * Weighted 0-100 scoring algorithm with transparent criterion-by-criterion explanations:
 * 1. Budget Fit (30 pts)
 * 2. Location & Proximity (25 pts)
 * 3. Gender & Sharing Compatibility (20 pts)
 * 4. AC & Food Preference (15 pts)
 * 5. Facilities Overlap (10 pts)
 */
export function computeSmartMatch(
  pg: PGListing,
  userCoords: GeoCoordinates,
  userCity: string,
  preferences: UserPreferences = DEFAULT_USER_PREFERENCES
): SmartMatchResult {
  const criteria: SmartMatchCriterion[] = [];

  // 1. Budget Fit (30 pts)
  let budgetScore = 0;
  let budgetExplanation = '';
  const overlapsBudget =
    pg.rentMin <= preferences.budgetMax && pg.rentMax >= preferences.budgetMin;
  if (overlapsBudget && pg.rentMin >= preferences.budgetMin * 0.85 && pg.rentMin <= preferences.budgetMax) {
    budgetScore = 30;
    budgetExplanation = `Starting rent ${formatCurrency(pg.rentMin)} fits inside your ${formatCurrency(preferences.budgetMin)}–${formatCurrency(preferences.budgetMax)} budget.`;
  } else if (overlapsBudget) {
    budgetScore = 24;
    budgetExplanation = `Rent range ${formatCurrency(pg.rentMin)}–${formatCurrency(pg.rentMax)} overlaps your target budget.`;
  } else if (pg.rentMin > preferences.budgetMax) {
    const overBy = pg.rentMin - preferences.budgetMax;
    const penalty = Math.min(22, Math.round((overBy / Math.max(1, preferences.budgetMax)) * 40));
    budgetScore = Math.max(6, 22 - penalty);
    budgetExplanation = `Starts ${formatCurrency(overBy)} above your ${formatCurrency(preferences.budgetMax)} max budget.`;
  } else {
    budgetScore = 26;
    budgetExplanation = `Priced below your range at ${formatCurrency(pg.rentMin)}, saving you monthly rent.`;
  }
  criteria.push({
    key: 'budget',
    label: 'Budget Fit',
    score: budgetScore,
    maxScore: 30,
    explanation: budgetExplanation,
    matched: budgetScore >= 24,
  });

  // 2. Location & Proximity (25 pts)
  const distanceKm = calculateDistanceKm(userCoords, pg.coordinates);
  const sameCity = pg.city.trim().toLowerCase() === userCity.trim().toLowerCase();
  let locationScore = 0;
  let locationExplanation = '';
  if (distanceKm <= 2.5) {
    locationScore = 25;
    locationExplanation = `Very close (${distanceKm} km away in ${pg.area}).`;
  } else if (distanceKm <= 6) {
    locationScore = 21;
    locationExplanation = `Convenient commute (${distanceKm} km away in ${pg.area}).`;
  } else if (distanceKm <= 12) {
    locationScore = 15;
    locationExplanation = `Moderate distance (${distanceKm} km from your selected area).`;
  } else if (sameCity) {
    locationScore = 10;
    locationExplanation = `Same city (${pg.city}), ${distanceKm} km from your pin.`;
  } else {
    locationScore = 4;
    locationExplanation = `Located in ${pg.city} (${distanceKm} km away).`;
  }
  criteria.push({
    key: 'location',
    label: 'Location & Proximity',
    score: locationScore,
    maxScore: 25,
    explanation: locationExplanation,
    matched: locationScore >= 18,
  });

  // 3. Gender & Sharing Compatibility (20 pts)
  let genderPts = 0;
  const genderExact =
    pg.gender === preferences.preferredGender ||
    (preferences.preferredGender === 'Unisex' && pg.gender === 'Unisex');
  const genderCompatible =
    genderExact || pg.gender === 'Unisex' || preferences.preferredGender === 'Unisex';
  genderPts = genderExact ? 10 : genderCompatible ? 7 : 0;

  const matchingSharing = pg.sharingTypes.filter((s) =>
    preferences.preferredSharing.includes(s)
  );
  const sharingPts =
    matchingSharing.length > 0
      ? 10
      : pg.sharingTypes.length > 0
        ? 3
        : 0;
  const gsScore = genderPts + sharingPts;
  const gsExplanation =
    genderPts === 0
      ? `Listed for ${pg.gender}, while your preference is ${preferences.preferredGender}.`
      : matchingSharing.length > 0
        ? `Matches ${pg.gender} stay with ${matchingSharing.join(' / ')} sharing available.`
        : `Matches ${pg.gender} preference; offers ${pg.sharingTypes.join(', ')} sharing.`;
  criteria.push({
    key: 'gender_sharing',
    label: 'Gender & Sharing',
    score: gsScore,
    maxScore: 20,
    explanation: gsExplanation,
    matched: gsScore >= 16,
  });

  // 4. AC & Food Preference (15 pts)
  const acMatches =
    preferences.acPreference === 'Both' ||
    pg.acType === 'Both' ||
    pg.acType === preferences.acPreference;
  const acPts = acMatches ? 8 : 2;

  const foodMatches =
    preferences.foodPreference === 'Both' ||
    pg.foodPreference === 'Both' ||
    pg.foodPreference === preferences.foodPreference;
  const foodPts = foodMatches ? 7 : pg.foodPreference === 'No Food' ? 2 : 3;
  const afScore = acPts + foodPts;
  criteria.push({
    key: 'ac_food',
    label: 'AC & Food Plan',
    score: afScore,
    maxScore: 15,
    explanation: `${pg.acType} rooms and ${pg.foodPreference} dining vs your ${preferences.acPreference} / ${preferences.foodPreference} preference.`,
    matched: afScore >= 13,
  });

  // 5. Facilities Overlap (10 pts)
  const desired = preferences.mustHaveFacilities;
  let facScore = 10;
  let facExplanation = 'Includes all your essential amenities.';
  if (desired.length > 0) {
    const matchedFacs = desired.filter((f) => pg.facilities.includes(f));
    facScore = Math.round((matchedFacs.length / desired.length) * 10);
    if (matchedFacs.length === desired.length) {
      facExplanation = `Has all ${desired.length} preferred amenities (${matchedFacs.join(', ')}).`;
    } else if (matchedFacs.length > 0) {
      const missing = desired.filter((f) => !pg.facilities.includes(f));
      facExplanation = `Includes ${matchedFacs.length}/${desired.length} must-haves (missing: ${missing.join(', ')}).`;
    } else {
      facExplanation = `Does not include your selected must-have amenities.`;
    }
  }
  criteria.push({
    key: 'facilities',
    label: 'Amenities Match',
    score: facScore,
    maxScore: 10,
    explanation: facExplanation,
    matched: facScore >= 7,
  });

  const totalScore = Math.min(
    100,
    Math.max(0, criteria.reduce((sum, item) => sum + item.score, 0))
  );

  let tier: SmartMatchResult['tier'] = 'Partial Match';
  if (totalScore >= 85) tier = 'Perfect Match';
  else if (totalScore >= 70) tier = 'Great Match';
  else if (totalScore >= 52) tier = 'Good Fit';

  const topReasons = criteria
    .filter((c) => c.matched)
    .slice(0, 2)
    .map((c) => c.label.toLowerCase());
  const summary =
    topReasons.length > 0
      ? `${tier} driven by strong ${topReasons.join(' and ')}.`
      : `${tier} based on your current budget and lifestyle preferences.`;

  return {
    totalScore,
    tier,
    summary,
    criteria,
  };
}
