/** GPS coordinates via expo-location, falling back to Gdynia if denied. */
import * as Location from 'expo-location';

import { DEFAULT_COORDS } from './api';
import type { Coords } from './types';

export async function getCoords(): Promise<Coords> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return DEFAULT_COORDS;
    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return { lat: pos.coords.latitude, lng: pos.coords.longitude };
  } catch {
    return DEFAULT_COORDS;
  }
}
