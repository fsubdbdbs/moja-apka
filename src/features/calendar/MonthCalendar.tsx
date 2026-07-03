/**
 * Module 4 — Tanning Calendar. Custom month grid (no heavy calendar dep) that
 * highlights days with tanning sessions using the signature gradient.
 */
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
} from 'date-fns';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { GlassView, Icon, Text } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { radius as radii, spacing, useTheme } from '@/theme';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

interface MonthCalendarProps {
  exposureDays: Set<string>;
  onSelectDay?: (date: Date) => void;
}

export function MonthCalendar({ exposureDays, onSelectDay }: MonthCalendarProps) {
  const theme = useTheme();
  const [cursor, setCursor] = useState(() => startOfMonth(new Date()));
  const today = new Date();

  const monthStart = startOfMonth(cursor);
  const days = eachDayOfInterval({ start: monthStart, end: endOfMonth(cursor) });
  // Monday-first leading blanks.
  const leadBlanks = (monthStart.getDay() + 6) % 7;

  const shift = (delta: number) => {
    haptics.selection();
    setCursor((c) => addMonths(c, delta));
  };

  return (
    <GlassView rounded="lg" floating style={{ padding: spacing.lg, gap: spacing.md }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Pressable onPress={() => shift(-1)} hitSlop={12}>
          <Icon name="chevron-back" size={22} tone="secondary" />
        </Pressable>
        <Text variant="heading">{format(cursor, 'LLLL yyyy')}</Text>
        <Pressable onPress={() => shift(1)} hitSlop={12}>
          <Icon name="chevron-forward" size={22} tone="secondary" />
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row' }}>
        {WEEKDAYS.map((d, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center' }}>
            <Text variant="caption" color="secondary">
              {d}
            </Text>
          </View>
        ))}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {Array.from({ length: leadBlanks }).map((_, i) => (
          <View key={`b${i}`} style={{ width: `${100 / 7}%`, height: 44 }} />
        ))}
        {days.map((date) => {
          const hasExposure = exposureDays.has(format(date, 'yyyy-MM-dd'));
          const isToday = isSameDay(date, today);
          const dim = !isSameMonth(date, cursor);
          return (
            <Pressable
              key={date.toISOString()}
              onPress={() => {
                haptics.light();
                onSelectDay?.(date);
              }}
              style={{
                width: `${100 / 7}%`,
                height: 44,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: radii.pill,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: isToday ? 1.5 : 0,
                  borderColor: theme.colors.primary,
                  overflow: 'hidden',
                }}
              >
                {hasExposure ? (
                  <LinearGradient
                    colors={theme.gradients.sunset}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                ) : null}
                <Text
                  variant="label"
                  color={hasExposure ? 'inverse' : dim ? 'secondary' : 'primary'}
                >
                  {format(date, 'd')}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </GlassView>
  );
}
