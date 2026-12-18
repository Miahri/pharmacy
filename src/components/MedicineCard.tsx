import { Link } from 'react-router';
import { BellRing, Bell, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import type { Medicine } from '@/types';
import { fmtPrice, medName, plural, useT } from '@/i18n';
import { MedThumb } from './MedThumb';
import { FavButton, cx } from './ui';
import { WaitlistModal, useSubscription } from './WaitlistModal';

export interface PriceStat {
  min: number;
  max: number;
  count: number;
}

export function MedicineCard({ med, stat }: { med: Medicine; stat?: PriceStat }) {
  const { t, lang } = useT();
  const [wait, setWait] = useState(false);
  const sub = useSubscription(med.id);
  const available = !!stat && stat.count > 0;

  return (
    <div className="group relative flex flex-col rounded-3xl bg-white p-3 shadow-soft ring-1 ring-line/70 transition hover:-translate-y-0.5 hover:shadow-lift">
      <Link to={`/medicine/${med.id}`} className="absolute inset-0 z-0 rounded-3xl" aria-label={medName(med, lang)} />
      <div className="relative">
        <MedThumb med={med} />
        <FavButton kind="med" id={med.id} className="absolute right-2 top-2 z-10" />
        <span
          className={cx(
            'absolute left-2 top-2 rounded-full px-2 py-0.5 text-[11px] font-bold',
            med.rx ? 'bg-rose-50 text-rose-700' : 'bg-white/90 text-brand-700',
          )}
        >
          {med.rx ? t('rx') : t('otc')}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3">
        <div className="line-clamp-2 font-bold leading-snug">{medName(med, lang)}</div>
        <div className="mt-0.5 line-clamp-1 text-xs text-muted">
          {t(`form_${med.form}`)} · {med.dose !== '—' ? `${med.dose} · ` : ''}
          {med.packCount} {t(`f_${med.packUnit}`)}
        </div>
        <div className="mt-auto pt-3">
          {available ? (
            <div className="flex items-end justify-between gap-2">
              <div>
                <div className="text-lg font-extrabold leading-none tracking-tight">
                  <span className="text-xs font-semibold text-muted">{t('from')} </span>
                  {fmtPrice(stat.min, lang)}
                </div>
                <div className="mt-1 text-xs font-medium text-brand-700">{plural(stat.count, lang, 'inPharmacies1', 'inPharmacies', t)}</div>
              </div>
              <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white">
                <ArrowRight size={17} />
              </span>
            </div>
          ) : (
            <div className="relative z-10">
              <div className="mb-2 text-sm font-semibold text-muted">{t('notAvailable')}</div>
              <button
                onClick={() => setWait(true)}
                className={cx('w-full', sub ? 'btn-soft' : 'btn-ghost')}
              >
                {sub ? <BellRing size={16} /> : <Bell size={16} />}
                {sub ? t('notifyOn') : t('notifyMe')}
              </button>
            </div>
          )}
        </div>
      </div>
      <WaitlistModal open={wait} onClose={() => setWait(false)} med={med} />
    </div>
  );
}
