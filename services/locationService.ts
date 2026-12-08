import * as Location from 'expo-location';
import { GeoCoordinates } from '@/types';

export interface ResolvedLocation {
  area: string;
  city: string;
  coordinates: GeoCoordinates;
}

export async function detectCurrentLocation(): Promise<ResolvedLocation> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Location permission denied. Please choose a city or neighborhood manually.');
  }

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  const coords: GeoCoordinates = {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };

  try {
    const [place] = await Location.reverseGeocodeAsync(coords);
    const area =
      place?.district ||
      place?.subregion ||
      place?.name ||
      'Current Area';
    const city = place?.city || place?.region || 'Bengaluru';
    return { area, city, coordinates: coords };
  } catch {
    return { area: 'Current Location', city: 'Bengaluru', coordinates: coords };
  }
}

export async function geocodeAddressQuery(query: string): Promise<ResolvedLocation> {
  const trimmed = query.trim();
  if (!trimmed) {
    throw new Error('Please enter an area or city name.');
  }

  const results = await Location.geocodeAsync(trimmed);
  if (!results || results.length === 0) {
    throw new Error(`Could not find coordinates for "${trimmed}".`);
  }

  const first = results[0];
  const coords: GeoCoordinates = {
    latitude: first.latitude,
    longitude: first.longitude,
  };

  try {
    const [place] = await Location.reverseGeocodeAsync(coords);
    return {
      area: place?.district || place?.name || trimmed.split(',')[0].trim(),
      city: place?.city || place?.region || trimmed,
      coordinates: coords,
    };
  } catch {
    return {
      area: trimmed.split(',')[0].trim(),
      city: trimmed,
      coordinates: coords,
    };
  }
}
