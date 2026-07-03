/**
 * Module 38 — AI Clothing Recommendations. A quick visual checklist derived from
 * the live UV / temperature before leaving the hotel room.
 */
import type { IconName } from '@/components/ui';
import type { Conditions } from '@/features/sun/types';

export interface ClothingItem {
  icon: IconName;
  labelKey: string;
}

export function recommendClothing(c: Conditions): ClothingItem[] {
  const items: ClothingItem[] = [];
  if (c.uv >= 3) items.push({ icon: 'glasses', labelKey: 'clothing.sunglasses' });
  if (c.uv >= 6) {
    items.push({ icon: 'aperture', labelKey: 'clothing.hat' });
    items.push({ icon: 'shirt', labelKey: 'clothing.upf' });
  }
  items.push({
    icon: 'color-fill',
    labelKey: c.uv >= 8 ? 'clothing.spf50' : c.uv >= 3 ? 'clothing.spf30' : 'clothing.spfLight',
  });
  if (c.tempC >= 26) items.push({ icon: 'water', labelKey: 'clothing.hydrate' });
  if (c.tempC <= 18) items.push({ icon: 'cloudy', labelKey: 'clothing.layer' });
  return items;
}
