/** Solar math via suncalc (Modules 22 & 24). */
import * as SunCalc from 'suncalc';

export interface Coords {
  lat: number;
  lng: number;
}

/** Exact time the sun is highest (peak UV) — Module 22. */
export function getSolarNoon(date: Date, { lat, lng }: Coords): Date {
  return SunCalc.getTimes(date, lat, lng).solarNoon;
}

export function getSunTimes(date: Date, { lat, lng }: Coords) {
  const t = SunCalc.getTimes(date, lat, lng);
  return { sunrise: t.sunrise, sunset: t.sunset, solarNoon: t.solarNoon };
}

/**
 * Sun bearing in compass degrees (0 = North, 90 = East). suncalc measures
 * azimuth in radians from due south, so we rotate by 180°. Used by the Sun
 * Alignment compass (Module 24).
 */
export function getSunAzimuthDeg(date: Date, { lat, lng }: Coords): number {
  const { azimuth } = SunCalc.getPosition(date, lat, lng);
  return (180 + (azimuth * 180) / Math.PI + 360) % 360;
}

/** Sun altitude in degrees above the horizon (negative = below / night). */
export function getSunAltitudeDeg(date: Date, { lat, lng }: Coords): number {
  return (SunCalc.getPosition(date, lat, lng).altitude * 180) / Math.PI;
}
