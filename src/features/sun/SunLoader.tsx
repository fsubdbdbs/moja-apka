/** Fetches real weather for the device's location once the app mounts. */
import { useEffect } from 'react';

import { useSun } from './sun.store';

export function SunLoader() {
  const refresh = useSun((s) => s.refresh);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  return null;
}
