/** Pure unit formatters (Module 6). Consumed via useFormatters() in the store. */
export type TimeFormat = '12h' | '24h';
export type TempUnit = 'C' | 'F';
export type LengthUnit = 'cm' | 'in';

export function formatTime(date: Date, fmt: TimeFormat): string {
  const h24 = date.getHours();
  const m = date.getMinutes().toString().padStart(2, '0');
  if (fmt === '24h') {
    return `${h24.toString().padStart(2, '0')}:${m}`;
  }
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m} ${period}`;
}

export function formatTemperature(celsius: number, unit: TempUnit): string {
  if (unit === 'F') {
    return `${Math.round((celsius * 9) / 5 + 32)}°F`;
  }
  return `${Math.round(celsius)}°C`;
}

export function formatLength(cm: number, unit: LengthUnit): string {
  if (unit === 'in') {
    return `${Math.round(cm / 2.54)} in`;
  }
  return `${Math.round(cm)} cm`;
}
