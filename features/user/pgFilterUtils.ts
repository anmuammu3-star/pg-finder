import {
  GeoCoordinates,
  PGFilterState,
  PGListing,
  SmartMatchResult,
  UserPreferences,
} from '@/types';
import {
  calculateDistanceKm,
  computeSmartMatch,
  DEFAULT_USER_PREFERENCES,
} from '@/utils/smartMatch';

export interface EnrichedPG {
  pg: PGListing;
  distanceKm: number;
  match: SmartMatchResult;
}

export function enrichAndFilterPGs(
  pgs: PGListing[],
  filters: PGFilterState,
  userCoords: GeoCoordinates,
  userCity: string,
  preferences: UserPreferences = DEFAULT_USER_PREFERENCES
): EnrichedPG[] {
  const query = filters.searchQuery.trim().toLowerCase();

  const enriched = pgs
    .filter((pg) => {
      if (query) {
        const haystack = `${pg.title} ${pg.area} ${pg.city} ${pg.address} ${pg.description}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (filters.gender !== 'All' && pg.gender !== filters.gender) {
        return false;
      }

      if (
        filters.acType !== 'All' &&
        pg.acType !== filters.acType &&
        pg.acType !== 'Both'
      ) {
        return false;
      }

      if (
        filters.foodPreference !== 'All' &&
        pg.foodPreference !== filters.foodPreference &&
        pg.foodPreference !== 'Both'
      ) {
        return false;
      }

      if (filters.budgetMax < 25000 && pg.rentMin > filters.budgetMax) {
        return false;
      }

      if (
        filters.sharingTypes.length > 0 &&
        !filters.sharingTypes.some((s) => pg.sharingTypes.includes(s))
      ) {
        return false;
      }

      if (
        filters.facilities.length > 0 &&
        !filters.facilities.every((f) => pg.facilities.includes(f))
      ) {
        return false;
      }

      return true;
    })
    .map((pg) => ({
      pg,
      distanceKm: calculateDistanceKm(userCoords, pg.coordinates),
      match: computeSmartMatch(pg, userCoords, userCity, preferences),
    }));

  return enriched.sort((a, b) => {
    switch (filters.sortBy) {
      case 'rent_asc':
        return a.pg.rentMin - b.pg.rentMin;
      case 'rent_desc':
        return b.pg.rentMin - a.pg.rentMin;
      case 'distance':
        return a.distanceKm - b.distanceKm;
      case 'popular':
        return b.pg.favouriteCount - a.pg.favouriteCount;
      case 'match':
      default:
        return b.match.totalScore - a.match.totalScore;
    }
  });
}

export function countActiveFilters(filters: PGFilterState): number {
  let count = 0;
  if (filters.gender !== 'All') count += 1;
  if (filters.acType !== 'All') count += 1;
  if (filters.foodPreference !== 'All') count += 1;
  if (filters.budgetMax < 25000) count += 1;
  if (filters.sharingTypes.length > 0) count += 1;
  if (filters.facilities.length > 0) count += 1;
  return count;
}
