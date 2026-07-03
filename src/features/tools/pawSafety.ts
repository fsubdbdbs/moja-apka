/**
 * Module 42 — Paw Safety Estimator. Rough asphalt-surface temperature from air
 * temp, UV and cloud cover. Asphalt in direct sun runs far hotter than the air;
 * dog paws start to burn around 52°C.
 */
export interface PawResult {
  asphaltC: number;
  safe: boolean;
  level: 'safe' | 'caution' | 'danger';
}

export function estimatePawSafety(airC: number, uv: number, clouds: number): PawResult {
  const sunFactor = (uv / 11) * (1 - clouds / 100);
  const asphaltC = Math.round(airC + sunFactor * 32);
  const level = asphaltC >= 52 ? 'danger' : asphaltC >= 45 ? 'caution' : 'safe';
  return { asphaltC, safe: level === 'safe', level };
}
