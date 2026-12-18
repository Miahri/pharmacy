import { useMemo, useState } from 'react';
import { ArrowUpDown, Check, List, Map as MapIcon } from 'lucide-react';
import { useT } from '@/i18n';
import { useCity, useCityPharmacies, useOrigin } from '@/lib/hooks';
import { distanceKm } from '@/lib/geo';
import { isOpenNow, openState } from '@/lib/hours';
import { useApp } from '@/store/app';
import { CHAINS } from '@/data/pharmacies';
import { PharmacyCard } from '@/components/PharmacyBits';
import { PharmacyMap } from '@/components/PharmacyMap';
import { LocateButton } from '@/components/LocateButton';
import { Segmented, SelectBox, cx } from '@/components/ui';
import { useNavigate } from 'react-router';

type Sort = 'distance' | 'rating' | 'name';

export default function PharmaciesPage() {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const city = useCity();
  const origin = useOrigin();
  const userLoc = useApp((s) => s.userLoc);
  const pharmacies = useCityPharmacies();
  const [sort, setSort] = useState<Sort>('distance');
  const [openOnly, setOpenOnly] = useState(false);
  const [allDay, setAllDay] = useState(false);
  const [delivery, setDelivery] = useState(false);
  const [reservation, setReservation] = useState(false);
  const [district, setDistrict] = useState('all');
  const [chain, setChain] = useState('all');
  const [view, setView] = useState<'list' | 'map'>('list');
  const [hover, setHover] = useState<string | null>(null);

  const districts = useMemo(() => [...new Set(pharmacies.map((p) => p.district))].sort(), [pharmacies]);
  const chains = useMemo(() => [...new Set(pharmacies.map((p) => p.chain).filter(Boolean))] as string[], [pharmacies]);

  const list = useMemo(() => {
    const l = pharmacies
      .filter(
        (p) =>
          (!openOnly || isOpenNow(p.hours)) &&
          (!allDay || p.hours.allDay) &&
          (!delivery || p.features.includes('delivery')) &&
          (!reservation || p.features.includes('reservation')) &&
          (district === 'all' || p.district === district) &&
          (chain === 'all' || p.chain === chain),
      )
      .map((p) => ({ p, d: distanceKm(origin, p) }));
    const cmp = {
      distance: (a: (typeof l)[0], b: (typeof l)[0]) => a.d - b.d,
      rating: (a: (typeof l)[0], b: (typeof l)[0]) => b.p.rating - a.p.rating,
      name: (a: (typeof l)[0], b: (typeof l)[0]) => a.p.name.localeCompare(b.p.name),
    }[sort];
    return l.sort(cmp);
  }, [pharmacies, openOnly, allDay, delivery, reservation, district, chain, origin, sort]);

  const openCount = pharmacies.filter((p) => isOpenNow(p.hours)).length;

  const chip = (on: boolean, set: (v: boolean) => void, label: string) => (
    <button onClick={() => set(!on)} className={cx('chip py-1.5 text-xs', on && 'chip-active')}>
      {on && <Check size={13} />}
      {label}
    </button>
  );

  return (
    <div className="container-x py-6 sm:py-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
            {t('pharmaciesTitle')} · {city.name[lang]}
          </h1>
          <div className="mt-1 text-sm text-muted">
            {t('pharmaciesCount', { n: pharmacies.length })} · <span className="font-semibold text-brand-700">{t('openNowCount', { n: openCount })}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <SelectBox
            value={sort}
            onChange={setSort}
            icon={<ArrowUpDown size={15} />}
            options={[
              { value: 'distance', label: t('sortDistance') },
              { value: 'rating', label: t('sortRating') },
              { value: 'name', label: t('sortName') },
            ]}
          />
          <div className="lg:hidden">
            <Segmented
              value={view}
              onChange={setView}
              options={[
                { value: 'list', label: <List size={16} /> },
                { value: 'map', label: <MapIcon size={16} /> },
              ]}
            />
          </div>
        </div>
      </div>
      <div className="no-scrollbar -mx-4 mb-5 flex items-center gap-2 overflow-x-auto px-4 pb-1">
        {chip(openOnly, setOpenOnly, t('onlyOpen'))}
        {chip(allDay, setAllDay, t('only24'))}
        {chip(delivery, setDelivery, t('withDelivery'))}
        {chip(reservation, setReservation, t('withReservation'))}
        <SelectBox value={district} onChange={setDistrict} options={[{ value: 'all', label: t('allDistricts') }, ...districts.map((d) => ({ value: d, label: d }))]} />
        {chains.length > 0 && (
          <SelectBox value={chain} onChange={setChain} options={[{ value: 'all', label: t('allChains') }, ...chains.map((c) => ({ value: c, label: CHAINS[c].name }))]} />
        )}
        <LocateButton />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className={cx('grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2', view === 'map' && 'hidden lg:grid')}>
          {list.map(({ p, d }) => (
            <div key={p.id} id={`ph-${p.id}`}>
              <PharmacyCard ph={p} distance={d} active={hover === p.id} onHover={setHover} />
            </div>
          ))}
          {!list.length && <div className="card col-span-full p-8 text-center text-sm text-muted">{t('nothingFound')}</div>}
        </div>
        <div className={cx('lg:block', view === 'list' && 'hidden')}>
          <div className="sticky top-24 h-[70vh] overflow-hidden rounded-3xl shadow-soft ring-1 ring-line/70 lg:h-[calc(100vh-8rem)]">
            <PharmacyMap
              points={list.map(({ p }) => ({
                id: p.id,
                lat: p.lat,
                lng: p.lng,
                label: hover === p.id ? p.name : '',
                color: p.color,
                closed: openState(p.hours).kind === 'closed',
              }))}
              center={city}
              activeId={hover}
              user={userLoc}
              onSelect={(id) => (hover === id ? navigate(`/pharmacy/${id}`) : (setHover(id), document.getElementById(`ph-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })))}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
