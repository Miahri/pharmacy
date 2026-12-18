import { Link } from 'react-router';
import { Car, Clock, CreditCard, HandHeart, Moon, Navigation, Stethoscope, Truck, CalendarCheck } from 'lucide-react';
import type { Feature, Pharmacy } from '@/types';
import { fmtDistance, useT } from '@/i18n';
import { CHAINS } from '@/data/pharmacies';
import { FavButton, OpenBadge, Rating, cx } from './ui';

export const FEATURE_ICON: Record<Feature, typeof Truck> = {
  delivery: Truck,
  card: CreditCard,
  parking: Car,
  allDay: Moon,
  reservation: CalendarCheck,
  consult: Stethoscope,
  accessible: HandHeart,
};

export function PharmacyAvatar({ ph, size = 44 }: { ph: Pharmacy; size?: number }) {
  const initials = ph.name
    .replace(/[^\p{L}\s+]/gu, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
  return (
    <div
      className="grid shrink-0 place-items-center rounded-2xl font-black text-white shadow-sm"
      style={{ width: size, height: size, background: `linear-gradient(135deg, ${ph.color}, ${ph.color}cc)`, fontSize: size * 0.34 }}
    >
      {initials || '+'}
    </div>
  );
}

export function FeatureIcons({ features, max = 5 }: { features: Feature[]; max?: number }) {
  const { t } = useT();
  return (
    <div className="flex items-center gap-1">
      {features.slice(0, max).map((f) => {
        const Icon = FEATURE_ICON[f];
        return (
          <span key={f} title={t(`f_${f}`)} className="grid size-7 place-items-center rounded-lg bg-canvas text-muted">
            <Icon size={14} />
          </span>
        );
      })}
    </div>
  );
}

export function PharmacyCard({
  ph,
  distance,
  active,
  onHover,
  extra,
}: {
  ph: Pharmacy;
  distance?: number;
  active?: boolean;
  onHover?: (id: string | null) => void;
  extra?: React.ReactNode;
}) {
  const { t, lang } = useT();
  return (
    <div
      onMouseEnter={() => onHover?.(ph.id)}
      onMouseLeave={() => onHover?.(null)}
      className={cx(
        'group relative rounded-3xl bg-white p-4 shadow-soft ring-1 transition hover:shadow-lift',
        active ? 'ring-2 ring-brand-500' : 'ring-line/70',
      )}
    >
      <Link to={`/pharmacy/${ph.id}`} className="absolute inset-0 rounded-3xl" aria-label={ph.name} />
      <div className="flex gap-3">
        <PharmacyAvatar ph={ph} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate font-bold">{ph.name}</div>
              <div className="truncate text-xs text-muted">
                {ph.chain ? `${CHAINS[ph.chain].name} · ` : ''}
                {ph.address}
              </div>
            </div>
            <FavButton kind="pharmacy" id={ph.id} className="relative z-10 -mr-1 -mt-1 size-8" />
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <OpenBadge hours={ph.hours} compact />
            <Rating value={ph.rating} small />
            {distance != null && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted">
                <Navigation size={12} />
                {fmtDistance(distance, t, lang)}
              </span>
            )}
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <FeatureIcons features={ph.features} max={4} />
            <span className="hidden shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-medium text-muted 2xl:inline-flex">
              <Clock size={11} />
              {ph.updatedMin < 60 ? t('minAgo', { n: ph.updatedMin }) : t('hAgo', { n: Math.round(ph.updatedMin / 60) })}
            </span>
          </div>
          {extra}
        </div>
      </div>
    </div>
  );
}
