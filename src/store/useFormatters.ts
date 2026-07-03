/** Formatters bound to the user's unit preferences (Module 6). */
import { useMemo } from 'react';

import {
  formatLength,
  formatTemperature,
  formatTime,
} from '@/lib/format/units';
import { useSettings } from './settings.store';

export function useFormatters() {
  const { timeFormat, tempUnit, lengthUnit } = useSettings();
  return useMemo(
    () => ({
      time: (date: Date) => formatTime(date, timeFormat),
      temp: (celsius: number) => formatTemperature(celsius, tempUnit),
      length: (cm: number) => formatLength(cm, lengthUnit),
    }),
    [timeFormat, tempUnit, lengthUnit]
  );
}
