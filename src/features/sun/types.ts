/** Shared weather/UV shapes (used by the real Open-Meteo layer + all sun UI). */
export interface Coords {
  lat: number;
  lng: number;
}

export interface Conditions {
  uv: number;
  tempC: number;
  windKmh: number;
  clouds: number; // %
  humidity: number; // %
  lat: number;
  lng: number;
}

export interface HourlyUV {
  hour: number; // 0..23 (local)
  uv: number;
}

export interface ForecastDay {
  date: string; // yyyy-mm-dd
  maxUV: number;
  tempC: number;
  clouds: number;
  windKmh: number;
}
