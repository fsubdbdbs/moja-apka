/**
 * Real weather/UV data from Open-Meteo (free, no API key). Replaces the old mock
 * engine. Feeds the UV dashboard, Best Days and the active-session math engine.
 */
import type { Conditions, ForecastDay, HourlyUV } from './types';

/** Fallback if GPS is denied/unavailable — Gdynia. */
export const DEFAULT_COORDS = { lat: 54.5189, lng: 18.5305 };

export interface WeatherData {
  conditions: Conditions;
  hourly: HourlyUV[];
  forecast: ForecastDay[];
}

const round = (n: number, d = 0) => {
  const f = 10 ** d;
  return Math.round((n ?? 0) * f) / f;
};

export async function fetchWeather(lat: number, lng: number): Promise<WeatherData> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&hourly=uv_index,temperature_2m,cloud_cover,wind_speed_10m,relative_humidity_2m` +
    `&daily=uv_index_max,temperature_2m_max,wind_speed_10m_max` +
    `&timezone=auto&forecast_days=7`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Weather API ${res.status}`);
  const json = await res.json();

  const H = json.hourly;
  const D = json.daily;

  // Today's 24 hours (Open-Meteo starts at local 00:00).
  const hourly: HourlyUV[] = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    uv: Math.max(0, round(H.uv_index?.[i] ?? 0, 1)),
  }));

  // Current conditions from the real local clock.
  const h = Math.min(23, Math.max(0, new Date().getHours()));
  const conditions: Conditions = {
    uv: Math.max(0, round(H.uv_index?.[h] ?? 0, 1)),
    tempC: round(H.temperature_2m?.[h] ?? 0),
    windKmh: round(H.wind_speed_10m?.[h] ?? 0),
    clouds: round(H.cloud_cover?.[h] ?? 0),
    humidity: round(H.relative_humidity_2m?.[h] ?? 0),
    lat,
    lng,
  };

  const forecast: ForecastDay[] = (D.time ?? []).map((date: string, d: number) => ({
    date,
    maxUV: round(D.uv_index_max?.[d] ?? 0, 1),
    tempC: round(D.temperature_2m_max?.[d] ?? 0),
    windKmh: round(D.wind_speed_10m_max?.[d] ?? 0),
    clouds: round(H.cloud_cover?.[d * 24 + 13] ?? 0), // midday cloud cover
  }));

  return { conditions, hourly, forecast };
}

/** Interpolate the UV index at the real current time from today's curve. */
export function uvAtNow(hourly: HourlyUV[]): number {
  if (hourly.length === 0) return 0;
  const now = new Date();
  const t = now.getHours() + now.getMinutes() / 60;
  const lo = Math.floor(t);
  const hi = Math.min(23, lo + 1);
  const frac = t - lo;
  const uv = (hourly[lo]?.uv ?? 0) * (1 - frac) + (hourly[hi]?.uv ?? 0) * frac;
  return Math.round(uv * 10) / 10;
}

/** Optimal beach day = strong sun, warm, clear skies. */
export function isOptimalDay(d: ForecastDay): boolean {
  return d.maxUV >= 6 && d.tempC >= 22 && d.clouds <= 35;
}
