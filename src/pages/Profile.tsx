import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Bell, BellRing, CalendarCheck, Heart, MapPin, Settings, Sparkles, Store, User, Zap, MessageCircle, Smartphone } from 'lucide-react';
import { medById } from '@/data/medicines';
import { pharmacyById, pharmaciesInCity } from '@/data/pharmacies';
import { cityById } from '@/data/cities';
import { fmtPrice, medName, useT } from '@/i18n';
import { useCity, useCityPriceIndex, useOrigin } from '@/lib/hooks';
import { distanceKm } from '@/lib/geo';
import { seeded } from '@/lib/rng';
import { useApp } from '@/store/app';
import { useFav } from '@/store/favorites';
import { useReservations } from '@/store/reservations';
import { useWaitlist, type Subscription } from '@/store/waitlist';
import { useToast } from '@/store/toast';
import { MedThumb } from '@/components/MedThumb';
import { MedicineCard } from '@/components/MedicineCard';
import { PharmacyAvatar, PharmacyCard } from '@/components/PharmacyBits';
import { CityPicker } from '@/components/Layout';
import { EmptyState, cx } from '@/components/ui';
import type { Lang } from '@/types';

type Tab = 'reservations' | 'waitlist' | 'favorites' | 'settings';

function Reservations() {
  const { t, lang } = useT();
  const list = useReservations((s) => s.list);
  if (!list.length)
    return (
      <div className="card">
        <EmptyState icon={<CalendarCheck size={28} />} title={t('noReservations')} action={<Link to="/search" className="btn-primary">{t('goSearch')}</Link>} />
      </div>
    );
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {list.map((r) => {
        const ph = pharmacyById(r.pharmacyId);
        const age = (Date.now() - r.createdAt) / 60000;
        const status = age < 30 ? 'preparing' : age < 60 * 24 ? 'ready' : 'done';
        return (
          <div key={r.code} className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-2xl font-black tracking-wider text-brand-700">{r.code}</div>
                <div className="text-xs text-muted">
                  {new Date(r.createdAt).toLocaleString(lang === 'en' ? 'en-GB' : 'ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} ·{' '}
                  {r.pickup === 'today' ? t('pickupToday') : t('pickupTomorrow')}
                </div>
              </div>
              <span
                className={cx(
                  'rounded-full px-2.5 py-1 text-xs font-bold',
                  status === 'preparing' ? 'bg-amber-50 text-amber-700' : status === 'ready' ? 'bg-brand-50 text-brand-700' : 'bg-canvas text-muted',
                )}
              >
                {status === 'preparing' ? t('statusPreparing') : status === 'ready' ? t('statusReady') : t('statusDone')}
              </span>
            </div>
            {ph && (
              <Link to={`/pharmacy/${ph.id}`} className="mt-4 flex items-center gap-3 rounded-2xl bg-canvas p-3 hover:bg-brand-50">
                <PharmacyAvatar ph={ph} size={36} />
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold">{ph.name}</div>
                  <div className="truncate text-xs text-muted">{ph.address}</div>
                </div>
              </Link>
            )}
            <ul className="mt-3 space-y-1 text-sm">
              {r.items.map((i) => {
                const m = medById(i.medId);
                return (
                  <li key={i.medId} className="flex justify-between gap-3">
                    <span className="truncate">
                      {m ? medName(m, lang) : i.medId} × {i.qty}
                    </span>
                    <span className="shrink-0 font-semibold">{fmtPrice(i.price * i.qty, lang)}</span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 flex justify-between border-t border-line/70 pt-3 font-bold">
              <span>{t('total')}</span>
              <span>{fmtPrice(r.total, lang)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function WaitRow({ sub }: { sub: Subscription }) {
  const { t, lang } = useT();
  const med = medById(sub.medId);
  const priceIdx = useCityPriceIndex();
  const arrive = useWaitlist((s) => s.arrive);
  const unsubscribe = useWaitlist((s) => s.unsubscribe);
  const push = useToast((s) => s.push);
  const cityId = useApp((s) => s.cityId);
  if (!med) return null;
  const ph = sub.pharmacyId ? pharmacyById(sub.pharmacyId) : null;
  const stat = priceIdx.get(med.id);
  const arrivedPh = sub.arrived ? pharmacyById(sub.arrived.pharmacyId) : null;

  const simulate = () => {
    const candidates = pharmaciesInCity(sub.cityId).filter((p) => p.features.includes('reservation'));
    const target = ph ?? candidates[Math.floor(seeded(sub.id) * candidates.length)];
    let price = Math.round(med.basePrice * target.priceFactor * 10) / 10;
    if (sub.maxPrice != null) price = Math.min(price, sub.maxPrice);
    arrive(sub.id, { pharmacyId: target.id, medId: med.id, price, qty: 6 });
    push(t('arrivedNotif', { med: medName(med, lang), ph: target.name, p: fmtPrice(price, lang) }), {
      action: { label: t('compare'), href: `/medicine/${med.id}` },
    });
  };

  return (
    <div className={cx('card p-4', sub.status === 'arrived' && 'ring-2 ring-brand-400')}>
      <div className="flex gap-3">
        <Link to={`/medicine/${med.id}`}>
          <MedThumb med={med} size="sm" className="size-16!" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <Link to={`/medicine/${med.id}`} className="line-clamp-1 font-bold hover:text-brand-700">
              {medName(med, lang)}
            </Link>
            <span
              className={cx(
                'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold',
                sub.status === 'arrived' ? 'bg-brand-500 text-white' : 'bg-amber-50 text-amber-700',
              )}
            >
              {sub.status === 'arrived' ? <BellRing size={12} /> : <Bell size={12} />}
              {sub.status === 'arrived' ? t('waitStatusArrived') : t('waitStatusWaiting')}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} />
              {ph ? ph.name : `${t('waitAnyPharmacy')} · ${cityById(sub.cityId).name[lang]}`}
            </span>
            {sub.maxPrice != null && <span>≤ {fmtPrice(sub.maxPrice, lang)}</span>}
            <span className="inline-flex items-center gap-1">
              {sub.channel === 'sms' ? <MessageCircle size={12} /> : <Smartphone size={12} />}
              {sub.channel === 'sms' ? t('channelSms') : t('channelPush')}
            </span>
          </div>
          {sub.status === 'arrived' && arrivedPh && sub.arrived ? (
            <div className="mt-2 text-sm font-semibold text-brand-800">
              {t('arrivedNotif', { med: medName(med, lang), ph: arrivedPh.name, p: fmtPrice(sub.arrived.price, lang) })}
            </div>
          ) : (
            stat &&
            sub.cityId === cityId &&
            ph && <div className="mt-2 text-xs font-semibold text-brand-700">{t('availableElsewhere', { n: stat.count, p: fmtPrice(stat.min, lang) })}</div>
          )}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-line/70 pt-3">
        {sub.status === 'waiting' ? (
          <button onClick={simulate} className="btn-soft mr-auto px-3 py-1.5 text-xs" title={t('simulateHint')}>
            <Zap size={14} /> {t('simulate')}
          </button>
        ) : (
          <Link to={`/medicine/${med.id}`} className="btn-primary mr-auto px-3 py-1.5 text-xs">
            {t('compare')}
          </Link>
        )}
        <button onClick={() => unsubscribe(sub.id)} className="btn-ghost px-3 py-1.5 text-xs">
          {t('unsubscribe')}
        </button>
      </div>
    </div>
  );
}

function Waitlist() {
  const { t } = useT();
  const subs = useWaitlist((s) => s.subs);
  if (!subs.length)
    return (
      <div className="card">
        <EmptyState
          icon={<BellRing size={28} />}
          title={t('noWaitlist')}
          text={t('noWaitlistHint')}
          action={
            <Link to="/medicine/lantus" className="btn-primary">
              {t('promoWaitTitle')}
            </Link>
          }
        />
      </div>
    );
  return (
    <>
      <p className="mb-3 flex items-center gap-2 text-xs text-muted">
        <Sparkles size={14} /> {t('simulateHint')}
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {subs.map((s) => (
          <WaitRow key={s.id} sub={s} />
        ))}
      </div>
    </>
  );
}

function Favorites() {
  const { t } = useT();
  const meds = useFav((s) => s.meds);
  const phs = useFav((s) => s.pharmacies);
  const priceIdx = useCityPriceIndex();
  const origin = useOrigin();
  if (!meds.length && !phs.length)
    return (
      <div className="card">
        <EmptyState icon={<Heart size={28} />} title={t('noFavorites')} text={t('noFavoritesHint')} />
      </div>
    );
  return (
    <div className="space-y-8">
      {meds.length > 0 && (
        <div>
          <div className="label">{t('favMeds')}</div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {meds.map((id) => {
              const m = medById(id);
              return m ? <MedicineCard key={id} med={m} stat={priceIdx.get(id)} /> : null;
            })}
          </div>
        </div>
      )}
      {phs.length > 0 && (
        <div>
          <div className="label">{t('favPharmacies')}</div>
          <div className="grid gap-3 md:grid-cols-2">
            {phs.map((id) => {
              const p = pharmacyById(id);
              return p ? <PharmacyCard key={id} ph={p} distance={distanceKm(origin, p)} /> : null;
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function SettingsTab() {
  const { t, lang } = useT();
  const setLang = useApp((s) => s.setLang);
  const city = useCity();
  const [cityOpen, setCityOpen] = useState(false);
  const langs: [Lang, string][] = [
    ['ru', 'Русский'],
    ['tk', 'Türkmençe'],
    ['en', 'English'],
  ];
  return (
    <div className="card max-w-lg space-y-6 p-6">
      <div>
        <div className="label">{t('language')}</div>
        <div className="grid grid-cols-3 gap-2">
          {langs.map(([v, l]) => (
            <button key={v} onClick={() => setLang(v)} className={cx('rounded-2xl p-3 text-sm font-semibold ring-1 transition', lang === v ? 'bg-brand-50 ring-brand-400' : 'ring-line hover:bg-canvas')}>
              {l}
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="label">{t('cityTitle')}</div>
        <button onClick={() => setCityOpen(true)} className="btn-ghost w-full justify-between">
          <span className="flex items-center gap-2">
            <MapPin size={16} /> {city.name[lang]}
          </span>
          <span className="text-brand-700">→</span>
        </button>
      </div>
      <CityPicker open={cityOpen} onClose={() => setCityOpen(false)} />
    </div>
  );
}

export default function ProfilePage() {
  const { t } = useT();
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as Tab) || 'reservations';
  const resCount = useReservations((s) => s.list.length);
  const waitCount = useWaitlist((s) => s.subs.length);
  const favCount = useFav((s) => s.meds.length + s.pharmacies.length);

  const tabs = useMemo(
    () =>
      [
        { id: 'reservations', label: t('tabReservations'), icon: CalendarCheck, n: resCount },
        { id: 'waitlist', label: t('tabWaitlist'), icon: BellRing, n: waitCount },
        { id: 'favorites', label: t('tabFavorites'), icon: Heart, n: favCount },
        { id: 'settings', label: t('tabSettings'), icon: Settings, n: 0 },
      ] as const,
    [t, resCount, waitCount, favCount],
  );

  return (
    <div className="container-x py-6 sm:py-8">
      <div className="relative mb-6 overflow-hidden rounded-[32px] bg-brand-950 p-6 text-white sm:p-8">
        <div className="absolute -right-16 -top-16 size-64 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <div className="grid size-16 place-items-center rounded-3xl bg-white/10 ring-1 ring-white/20">
            <User size={30} />
          </div>
          <div>
            <div className="text-2xl font-black">{t('guest')}</div>
            <p className="mt-0.5 max-w-md text-sm text-white/60">{t('guestHint')}</p>
          </div>
        </div>
        <div className="relative mt-6 grid grid-cols-3 gap-3 sm:max-w-md">
          {(
            [
              [resCount, t('tabReservations'), CalendarCheck],
              [waitCount, t('tabWaitlist'), BellRing],
              [favCount, t('tabFavorites'), Store],
            ] as const
          ).map(([n, l, Icon]) => (
            <div key={l} className="rounded-2xl bg-white/10 p-3">
              <Icon size={16} className="text-brand-300" />
              <div className="mt-1 text-xl font-black">{n}</div>
              <div className="truncate text-[11px] text-white/60">{l}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4">
        {tabs.map(({ id, label, icon: Icon, n }) => (
          <button key={id} onClick={() => setParams({ tab: id }, { replace: true })} className={cx('chip', tab === id && 'chip-active')}>
            <Icon size={16} />
            {label}
            {n > 0 && <span className={cx('rounded-full px-1.5 text-[11px] font-bold', tab === id ? 'bg-white/20' : 'bg-canvas')}>{n}</span>}
          </button>
        ))}
      </div>

      {tab === 'reservations' && <Reservations />}
      {tab === 'waitlist' && <Waitlist />}
      {tab === 'favorites' && <Favorites />}
      {tab === 'settings' && <SettingsTab />}
    </div>
  );
}
