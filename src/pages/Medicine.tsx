import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  BellRing,
  ChevronDown,
  ChevronRight,
  FileText,
  List,
  Map as MapIcon,
  Navigation,
  ShoppingBag,
  TrendingDown,
  Check,
  Info,
} from 'lucide-react';
import { medById, analogsOf } from '@/data/medicines';
import { categoryById } from '@/data/categories';
import { COUNTRIES } from '@/i18n/dict';
import { fmtDistance, fmtPrice, innName, medName, useT } from '@/i18n';
import { useCity, useCityPharmacies, useCityPriceIndex, useMedOffers, useOrigin, type CityOffer } from '@/lib/hooks';
import { isOpenNow, openState } from '@/lib/hours';
import { useApp } from '@/store/app';
import { useCart } from '@/store/cart';
import { useToast } from '@/store/toast';
import { MedThumb } from '@/components/MedThumb';
import { FavButton, OpenBadge, Rating, Segmented, SelectBox, Stepper, cx } from '@/components/ui';
import { PharmacyAvatar } from '@/components/PharmacyBits';
import { PharmacyMap } from '@/components/PharmacyMap';
import { WaitlistModal, useSubscription } from '@/components/WaitlistModal';
import { MedicineCard } from '@/components/MedicineCard';
import { LocateButton } from '@/components/LocateButton';
import NotFound from './NotFound';
import type { Pharmacy } from '@/types';

type OSort = 'price' | 'distance' | 'rating';

function OfferRow({
  o,
  best,
  nearest,
  active,
  onHover,
}: {
  o: CityOffer;
  best: boolean;
  nearest: boolean;
  active: boolean;
  onHover: (id: string | null) => void;
}) {
  const { t, lang } = useT();
  const inCart = useCart((s) => s.items.find((i) => i.medId === o.medId && i.pharmacyId === o.pharmacyId));
  const add = useCart((s) => s.add);
  const setQty = useCart((s) => s.setQty);
  const push = useToast((s) => s.push);
  const ph = o.pharmacy;
  const canReserve = ph.features.includes('reservation');

  return (
    <div
      id={`offer-${ph.id}`}
      onMouseEnter={() => onHover(ph.id)}
      onMouseLeave={() => onHover(null)}
      className={cx('rounded-3xl bg-white p-4 ring-1 transition', active ? 'shadow-lift ring-2 ring-brand-400' : 'shadow-soft ring-line/70')}
    >
      <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
        <Link to={`/pharmacy/${ph.id}`}>
          <PharmacyAvatar ph={ph} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Link to={`/pharmacy/${ph.id}`} className="truncate font-bold hover:text-brand-700">
              {ph.name}
            </Link>
            {best && <span className="rounded-full bg-accent-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">{t('cheapest')}</span>}
            {nearest && <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-700">{t('nearest')}</span>}
          </div>
          <div className="truncate text-xs text-muted">
            {ph.address} · {t('priceUpdated', { t: ph.updatedMin < 60 ? t('minAgo', { n: ph.updatedMin }) : t('hAgo', { n: Math.round(ph.updatedMin / 60) }) }).toLowerCase()}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <OpenBadge hours={ph.hours} compact />
            <Rating value={ph.rating} small />
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted">
              <Navigation size={12} />
              {fmtDistance(o.distance, t, lang)}
            </span>
          </div>
        </div>
        <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
          <div className="text-left sm:text-right">
            <div className={cx('text-xl font-black tracking-tight', best && 'text-accent-600')}>{fmtPrice(o.price, lang)}</div>
            <div className={cx('text-xs font-semibold', o.qty <= 3 ? 'text-amber-600' : 'text-brand-700')}>
              {o.qty <= 3 ? `${t('lowStock')} · ${t('pcsLeft', { n: o.qty })}` : t('inStock')}
            </div>
          </div>
          <div className="w-36 shrink-0 text-right">
            {inCart ? (
              <div className="flex flex-col items-end gap-1">
                <Stepper value={inCart.qty} max={o.qty} onChange={(v) => setQty(o.medId, ph.id, v)} />
                <Link to="/cart" className="text-[11px] font-semibold text-brand-700 hover:underline">
                  {t('inCart')} →
                </Link>
              </div>
            ) : canReserve ? (
              <button
                onClick={() => {
                  add(o.medId, ph.id);
                  push(t('added'), { action: { label: t('navCart'), href: '/cart' } });
                }}
                className="btn-primary w-full px-3 py-2"
              >
                <ShoppingBag size={16} />
                {t('addToCart')}
              </button>
            ) : (
              <span className="inline-block rounded-xl bg-canvas px-3 py-2 text-xs font-semibold text-muted">{t('noReservation')}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PriceRange({ offers }: { offers: CityOffer[] }) {
  const { t, lang } = useT();
  const prices = offers.map((o) => o.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
  const pos = max === min ? 50 : ((avg - min) / (max - min)) * 100;
  return (
    <div>
      <div className="label">{t('priceRange')}</div>
      <div className="relative mt-3 h-2 rounded-full bg-gradient-to-r from-brand-400 via-amber-300 to-rose-400">
        <div className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-ink shadow" style={{ left: `${pos}%` }} />
      </div>
      <div className="mt-2 flex justify-between text-xs">
        <span>
          <span className="text-muted">{t('minPrice')} </span>
          <b>{fmtPrice(min, lang)}</b>
        </span>
        <span>
          <span className="text-muted">{t('avgPrice')} </span>
          <b>{fmtPrice(avg, lang)}</b>
        </span>
        <span>
          <span className="text-muted">{t('maxPrice')} </span>
          <b>{fmtPrice(max, lang)}</b>
        </span>
      </div>
    </div>
  );
}

export default function MedicinePage() {
  const { id = '' } = useParams();
  const med = medById(id);
  if (!med) return <NotFound />;
  return <MedicineView key={med.id} medId={med.id} />;
}

function MedicineView({ medId }: { medId: string }) {
  const med = medById(medId)!;
  const { t, lang } = useT();
  const city = useCity();
  const origin = useOrigin();
  const userLoc = useApp((s) => s.userLoc);
  const pushViewed = useApp((s) => s.pushViewed);
  const offers = useMedOffers(med.id);
  const pharmacies = useCityPharmacies();
  const priceIdx = useCityPriceIndex();
  const sub = useSubscription(med.id);
  const category = categoryById(med.category);

  const [sort, setSort] = useState<OSort>('price');
  const [openOnly, setOpenOnly] = useState(false);
  const [allDay, setAllDay] = useState(false);
  const [delivery, setDelivery] = useState(false);
  const [district, setDistrict] = useState('all');
  const [view, setView] = useState<'list' | 'map'>('list');
  const [hover, setHover] = useState<string | null>(null);
  const [waitFor, setWaitFor] = useState<{ ph?: Pharmacy } | null>(null);
  const [showMissing, setShowMissing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const offersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    pushViewed(med.id);
  }, [med.id, pushViewed]);

  const districts = useMemo(() => [...new Set(pharmacies.map((p) => p.district))].sort(), [pharmacies]);
  const cheapestId = useMemo(() => [...offers].sort((a, b) => a.price - b.price)[0]?.pharmacyId, [offers]);
  const nearestId = useMemo(() => [...offers].sort((a, b) => a.distance - b.distance)[0]?.pharmacyId, [offers]);

  const shown = useMemo(() => {
    const list = offers.filter(
      (o) =>
        (!openOnly || isOpenNow(o.pharmacy.hours)) &&
        (!allDay || o.pharmacy.hours.allDay) &&
        (!delivery || o.pharmacy.features.includes('delivery')) &&
        (district === 'all' || o.pharmacy.district === district),
    );
    const cmp = {
      price: (a: CityOffer, b: CityOffer) => a.price - b.price,
      distance: (a: CityOffer, b: CityOffer) => a.distance - b.distance,
      rating: (a: CityOffer, b: CityOffer) => b.pharmacy.rating - a.pharmacy.rating,
    }[sort];
    return [...list].sort(cmp);
  }, [offers, openOnly, allDay, delivery, district, sort]);

  const missing = useMemo(() => {
    const has = new Set(offers.map((o) => o.pharmacyId));
    return pharmacies.filter((p) => !has.has(p.id));
  }, [offers, pharmacies]);

  const analogs = useMemo(() => analogsOf(med), [med]);
  const myMin = offers.length ? Math.min(...offers.map((o) => o.price)) : med.basePrice;
  const max = offers.length ? Math.max(...offers.map((o) => o.price)) : 0;

  const points = shown.map((o) => ({
    id: o.pharmacyId,
    lat: o.pharmacy.lat,
    lng: o.pharmacy.lng,
    label: fmtPrice(o.price, lang).replace(' TMT', ''),
    color: o.pharmacy.color,
    best: o.pharmacyId === cheapestId,
    closed: openState(o.pharmacy.hours).kind === 'closed',
  }));

  const props: [string, React.ReactNode][] = [
    [t('activeSubstance'), innName(med, lang)],
    [t('form'), t(`form_${med.form}`)],
    [t('dosage'), med.dose],
    [t('pack'), `${med.packCount} ${t(`f_${med.packUnit}`)}`],
    [t('manufacturer'), med.manufacturer],
    [t('country'), COUNTRIES[med.country]?.[lang] ?? med.country],
    [t('category'), category ? <Link className="text-brand-700 hover:underline" to={`/search?cat=${category.id}`}>{category.name[lang]}</Link> : '—'],
    [t('prescription'), med.rx ? t('rx') : t('otc')],
  ];

  const chip = (on: boolean, set: (v: boolean) => void, label: string) => (
    <button onClick={() => set(!on)} className={cx('chip py-1.5 text-xs', on && 'chip-active')}>
      {on && <Check size={13} />}
      {label}
    </button>
  );

  return (
    <div className="container-x py-6 sm:py-8">
      <nav className="mb-5 flex items-center gap-1 text-xs font-semibold text-muted">
        <Link to="/search" className="hover:text-ink">
          {t('navCatalog')}
        </Link>
        <ChevronRight size={14} />
        {category && (
          <>
            <Link to={`/search?cat=${category.id}`} className="hover:text-ink">
              {category.name[lang]}
            </Link>
            <ChevronRight size={14} />
          </>
        )}
        <span className="truncate text-ink">{medName(med, lang)}</span>
      </nav>

      {/* Top */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-10">
        <div className="relative">
          <MedThumb med={med} size="lg" className="shadow-soft ring-1 ring-line/70" />
          <FavButton kind="med" id={med.id} className="absolute right-4 top-4 size-11" />
        </div>
        <div className="flex flex-col">
          <div className="flex flex-wrap gap-2">
            <span className={cx('rounded-full px-2.5 py-1 text-xs font-bold', med.rx ? 'bg-rose-50 text-rose-700' : 'bg-brand-50 text-brand-700')}>{med.rx ? t('rx') : t('otc')}</span>
            {category && (
              <span className="rounded-full px-2.5 py-1 text-xs font-bold" style={{ background: `${category.color}1a`, color: category.color }}>
                {category.name[lang]}
              </span>
            )}
          </div>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{medName(med, lang)}</h1>
          <div className="mt-1 text-muted">
            {t(`form_${med.form}`)} · {med.dose !== '—' ? `${med.dose} · ` : ''}
            {med.packCount} {t(`f_${med.packUnit}`)} · {med.manufacturer}
          </div>
          <div className="mt-1 text-sm text-muted">
            {t('activeSubstance')}: <b className="text-ink">{innName(med, lang)}</b>
          </div>

          <div className="card mt-6 p-5">
            {offers.length ? (
              <>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <div className="text-sm text-muted">
                      {offers.length === 1 ? t('inPharmacies1') : t('inPharmacies', { n: offers.length })} · {city.name[lang]}
                    </div>
                    <div className="mt-1 text-3xl font-black tracking-tight">
                      <span className="text-base font-semibold text-muted">{t('from')} </span>
                      {fmtPrice(myMin, lang)}
                    </div>
                  </div>
                  {max - myMin > 0.5 && (
                    <div className="inline-flex items-center gap-1.5 rounded-2xl bg-accent-50 px-3 py-2 text-sm font-bold text-accent-600">
                      <TrendingDown size={16} />
                      {t('savings', { p: fmtPrice(max - myMin, lang) })}
                    </div>
                  )}
                </div>
                {offers.length > 1 && (
                  <div className="mt-5">
                    <PriceRange offers={offers} />
                  </div>
                )}
                <button className="btn-primary mt-5 w-full py-3 sm:w-auto" onClick={() => offersRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                  {t('compare')}
                  <ChevronDown size={16} />
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent-50 text-accent-500">
                  <BellRing size={26} />
                </div>
                <div className="flex-1">
                  <div className="font-bold">{t('noOffersCity')}</div>
                  <p className="mt-0.5 text-sm text-muted">{t('noOffersCityHint')}</p>
                </div>
                <button onClick={() => setWaitFor({})} className={cx('shrink-0', sub ? 'btn-soft' : 'btn-accent')}>
                  {sub ? <BellRing size={16} /> : <Bell size={16} />}
                  {sub ? t('notifyOn') : t('notifyMe')}
                </button>
              </div>
            )}
          </div>

          {med.rx && (
            <div className="mt-3 flex items-start gap-2 rounded-2xl bg-rose-50 p-3 text-sm text-rose-800">
              <FileText size={17} className="mt-0.5 shrink-0" />
              {t('rxNote')}
            </div>
          )}
        </div>
      </div>

      {/* Analogs */}
      {analogs.length > 0 && (
        <section className="mt-12">
          <h2 className="h-section">{t('analogs')}</h2>
          <p className="mb-5 mt-1 text-sm text-muted">{t('analogsText', { inn: innName(med, lang) })}</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {analogs.map((a) => {
              const st = priceIdx.get(a.id);
              const diff = st ? myMin - st.min : 0;
              return (
                <div key={a.id} className="relative">
                  {diff > 0.5 && (
                    <span className="absolute -top-2 left-3 z-10 rounded-full bg-accent-500 px-2 py-0.5 text-[11px] font-bold text-white shadow">
                      {t('cheaperBy', { p: fmtPrice(diff, lang) })}
                    </span>
                  )}
                  <MedicineCard med={a} stat={st} />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Offers */}
      {offers.length > 0 && (
        <section ref={offersRef} className="mt-12 scroll-mt-24">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="h-section">{t('whereToBuy')}</h2>
              <div className="mt-1 text-sm text-muted">{t('offersCount', { n: shown.length })}</div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Segmented
                value={sort}
                onChange={setSort}
                options={[
                  { value: 'price', label: t('cheapest') },
                  { value: 'distance', label: t('nearest') },
                  { value: 'rating', label: t('sortRating') },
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
          <div className="no-scrollbar -mx-4 mb-4 flex items-center gap-2 overflow-x-auto px-4 pb-1">
            {chip(openOnly, setOpenOnly, t('onlyOpen'))}
            {chip(allDay, setAllDay, t('only24'))}
            {chip(delivery, setDelivery, t('withDelivery'))}
            <SelectBox
              value={district}
              onChange={setDistrict}
              options={[{ value: 'all', label: t('allDistricts') }, ...districts.map((d) => ({ value: d, label: d }))]}
            />
            <LocateButton />
          </div>
          {!userLoc && (
            <p className="mb-4 flex items-center gap-1.5 text-xs text-muted">
              <Info size={13} /> {t('locationDemo')}
            </p>
          )}

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)]">
            <div className={cx('space-y-3', view === 'map' && 'hidden lg:block')}>
              <AnimatePresence initial={false}>
                {(expanded ? shown : shown.slice(0, 6)).map((o) => (
                  <motion.div key={o.pharmacyId} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <OfferRow o={o} best={o.pharmacyId === cheapestId} nearest={o.pharmacyId === nearestId} active={hover === o.pharmacyId} onHover={setHover} />
                  </motion.div>
                ))}
              </AnimatePresence>
              {!expanded && shown.length > 6 && (
                <button onClick={() => setExpanded(true)} className="btn-ghost w-full py-3">
                  {t('showMore', { n: shown.length - 6 })}
                  <ChevronDown size={16} />
                </button>
              )}
              {!shown.length && <div className="card p-8 text-center text-sm text-muted">{t('nothingFound')}</div>}

              {missing.length > 0 && (
                <div className="card overflow-hidden">
                  <button onClick={() => setShowMissing((s) => !s)} className="flex w-full items-center justify-between p-4 text-sm font-semibold">
                    <span>
                      {t('notAvailable')}: {missing.length}
                    </span>
                    <ChevronDown size={18} className={cx('transition', showMissing && 'rotate-180')} />
                  </button>
                  {showMissing && (
                    <div className="divide-y divide-line/70 border-t border-line/70">
                      {missing.map((p) => (
                        <div key={p.id} className="flex items-center gap-3 px-4 py-3">
                          <PharmacyAvatar ph={p} size={34} />
                          <div className="min-w-0 flex-1">
                            <Link to={`/pharmacy/${p.id}`} className="block truncate text-sm font-bold hover:text-brand-700">
                              {p.name}
                            </Link>
                            <div className="truncate text-xs text-muted">{p.address}</div>
                          </div>
                          <button onClick={() => setWaitFor({ ph: p })} className="btn-ghost px-3 py-1.5 text-xs">
                            <Bell size={14} />
                            {t('notifyMe')}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className={cx('lg:block', view === 'list' && 'hidden')}>
              <div className="sticky top-24 h-[70vh] overflow-hidden rounded-3xl shadow-soft ring-1 ring-line/70 lg:h-[calc(100vh-8rem)]">
                <PharmacyMap
                  points={points}
                  center={{ ...city }}
                  activeId={hover}
                  user={userLoc ?? origin}
                  onSelect={(pid) => {
                    setHover(pid);
                    if (view === 'map' && window.innerWidth < 1024) setView('list');
                    setTimeout(() => document.getElementById(`offer-${pid}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Details */}
      <section className="mt-12 grid items-start gap-4 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="mb-4 text-lg font-extrabold">{t('indications')}</h2>
          <p className="text-sm leading-relaxed text-ink/80">{category?.about[lang]}</p>
          <p className="mt-4 flex items-start gap-2 rounded-2xl bg-canvas p-3 text-xs text-muted">
            <Info size={14} className="mt-0.5 shrink-0" />
            {t('instructionNote')}
          </p>
        </div>
        <div className="card p-6">
          <dl className="divide-y divide-line/70">
            {props.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2.5 text-sm">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <WaitlistModal open={!!waitFor} onClose={() => setWaitFor(null)} med={med} pharmacy={waitFor?.ph} />
    </div>
  );
}
