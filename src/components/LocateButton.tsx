import { useState } from 'react';
import { LocateFixed, Loader } from 'lucide-react';
import { useT } from '@/i18n';
import { useApp } from '@/store/app';
import { useCity } from '@/lib/hooks';
import { distanceKm } from '@/lib/geo';
import { useToast } from '@/store/toast';
import { cx } from './ui';

export function LocateButton() {
  const { t } = useT();
  const city = useCity();
  const userLoc = useApp((s) => s.userLoc);
  const setUserLoc = useApp((s) => s.setUserLoc);
  const push = useToast((s) => s.push);
  const [busy, setBusy] = useState(false);

  return (
    <button
      onClick={() => {
        if (!navigator.geolocation) return;
        setBusy(true);
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setBusy(false);
            const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            if (distanceKm(loc, city) > 40) {
              push(t('locationFar'), { tone: 'info' });
              setUserLoc(null);
            } else setUserLoc(loc);
          },
          () => setBusy(false),
          { timeout: 8000 },
        );
      }}
      className={cx('chip py-1.5 text-xs', userLoc && 'chip-active')}
    >
      {busy ? <Loader size={14} className="animate-spin" /> : <LocateFixed size={14} />}
      {userLoc ? t('myLocation') : t('locate')}
    </button>
  );
}
