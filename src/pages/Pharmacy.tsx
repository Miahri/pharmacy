import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowUpDown, Bell, BellRing, Clock, MapPin, Navigation, PackageSearch, Phone, Route, Search, ShoppingBag } from 'lucide-react';
import { pharmacyById, CHAINS } from '@/data/pharmacies';
import { MEDICINES } from '@/data/medicines';
import { CATEGORIES } from '@/data/categories';
import { fmtDistance, fmtPrice, medName, useT } from '@/i18n';
import { usePharmacyOffers, useOrigin } from '@/lib/hooks';
import { searchMedicines } from '@/lib/search';
import { ashgabatNow, hoursForDay } from '@/lib/hours';
import { distanceKm } from '@/lib/geo';
import { useCart } from '@/store/cart';
import { useToast } from '@/store/toast';
import { MedThumb } from '@/components/MedThumb';
import { PharmacyAvatar, FEATURE_ICON } from '@/components/PharmacyBits';
import { PharmacyMap } from '@/components/PharmacyMap';
import { EmptyState, FavButton, OpenBadge, Rating, SelectBox, Stepper, Toggle, cx } from '@/components/ui';
import { WaitlistModal, useSubscription } from '@/components/WaitlistModal';
import NotFound from './NotFound';
import type { Medicine, Offer, Pharmacy } from '@/types';

type Sort = 'popular' | 'priceAsc' | 'priceDesc' | 'name';

function ProductRow({ med, offer, ph }: { med: Medicine; offer?: Offer; ph: Pharmacy }) {
  const { t, lang } = useT();
  const inCart = useCart((s) => s.items.find((i) => i.medId === med.id && i.pharmacyId === ph.id));
  const add = useCart((s) => s.add);
  const setQty = useCart((s) => s.setQty);
  const push = useToast((s) => s.push);
  const sub = useSubscription(med.id);
  const [wait, setWait] = useState(false);

  return (
    <div className={cx('flex items-center gap-3 rounded-3xl bg-white p-3 ring-1 ring-line/70 transition hover:shadow-soft', !offer && 'opacity-80')}>
      <Link to={`/medicine/${med.id}`}>
        <MedThumb med={med} size="sm" className="size-16!" />
      </Link>
      <div className="min-w-0 flex-1">
        <Link to={`/medicine/${med.id}`} className="line-clamp-1 font-bold hover:text-brand-700">
          {medName(med, lang)}
        </Link>
        <div className="line-clamp-1 text-xs text-muted">
          {t(`form_${med.form}`)} · {med.dose !== '—' ? `${med.dose} · ` : ''}
          {med.packCount} {t(`f_${med.packUnit}`)}
          {med.rx && <span className="font-semibold text-rose-600"> · {t('rx')}</span>}
        </div>
        {offer ? (
          <div className="mt-1 flex items-baseline gap-2">
            <span className="whitespace-nowrap text-lg font-extrabold">{fmtPrice(offer.price, lang)}</span>
            <span className={cx('whitespace-nowrap text-xs font-semibold', offer.qty <= 3 ? 'text-amber-600' : 'text-brand-700')}>
              {offer.qty <= 3 ? t('lowStock') : t('inStock')}
            </span>
          </div>
        ) : (
          <div className="mt-1 text-sm font-semibold text-muted">{t('notAvailable')}</div>
        )}
      </div>
      <div className="shrink-0">
        {offer ? (
          inCart ? (
            <Stepper value={inCart.qty} max={offer.qty} onChange={(v) => setQty(med.id, ph.id, v)} />
          ) : !ph.features.includes('reservation') ? (
            <span className="rounded-xl bg-canvas px-3 py-2 text-xs font-semibold text-muted">{t('noReservation')}</span>
          ) : (
            <button
              onClick={() => {
                add(med.id, ph.id);
                push(t('added'), { action: { label: t('navCart'), href: '/cart' } });
              }}
              className="btn-primary size-10 p-0 sm:w-auto sm:px-3.5"
              aria-label={t('addToCart')}
            >
              <ShoppingBag size={16} />
              <span className="hidden sm:inline">{t('addToCart')}</span>
            </button>
          )
        ) : (
          <button onClick={() => setWait(true)} className={cx('size-10 p-0 sm:w-auto sm:px-3.5', sub ? 'btn-soft' : 'btn-ghost')} aria-label={t('notifyMe')}>
            {sub ? <BellRing size={16} /> : <Bell size={16} />}
            <span className="hidden sm:inline">{sub ? t('notifyOn') : t('notifyMe')}</span>
          </button>
        )}
      </div>
      <WaitlistModal open={wait} onClose={() => setWait(false)} med={med} pharmacy={ph} />
    </div>
  );
}

export default function PharmacyPage() {
  const { id = '' } = useParams();
  const ph = pharmacyById(id);
  if (!ph) return <NotFound />;
  return <PharmacyView key={ph.id} ph={ph} />;
}

function PharmacyView({ ph }: { ph: Pharmacy }) {
  const { t, lang } = useT();
  const offers = usePharmacyOffers(ph.id);
  const origin = useOrigin();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [showMissing, setShowMissing] = useState(false);
  const [sort, setSort] = useState<Sort>('popular');

  const offerMap = useMemo(() => new Map(offers.map((o) => [o.medId, o])), [offers]);
  const cats = useMemo(() => CATEGORIES.filter((c) => MEDICINES.some((m) => m.category === c.id && offerMap.has(m.id))), [offerMap]);

  const products = useMemo(() => {
    const base = q.trim() ? searchMedicines(q).map((h) => h.med) : MEDICINES;
    const list = base.filter((m) => (cat === 'all' || m.category === cat) && (showMissing || offerMap.has(m.id)));
    if (q.trim() && sort === 'popular') return list;
    const price = (m: Medicine) => offerMap.get(m.id)?.price;
    const cmp: Record<Sort, (a: Medicine, b: Medicine) => number> = {
      popular: (a, b) => b.popularity - a.popularity,
      priceAsc: (a, b) => (price(a) ?? Infinity) - (price(b) ?? Infinity),
      priceDesc: (a, b) => (price(b) ?? -1) - (price(a) ?? -1),
      name: (a, b) => medName(a, lang).localeCompare(medName(b, lang)),
    };
    return [...list].sort((a, b) => Number(offerMap.has(b.id)) - Number(offerMap.has(a.id)) || cmp[sort](a, b));
  }, [q, cat, showMissing, offerMap, sort, lang]);

  const now = ashgabatNow();
  const days = t('days').split(',');
  const dist = distanceKm(origin, ph);

  return (
    <div>
      {/* Cover */}
      <div className="relative overflow-hidden" style={{ background: `linear-gradient(120deg, ${ph.color}, ${ph.color}bb 60%, ${ph.color}88)` }}>
        <svg className="absolute inset-0 h-full w-full opacity-10" aria-hidden>
          <defs>
            <pattern id="pp" width="36" height="36" patternUnits="userSpaceOnUse">
              <path d="M16 10h4v6h6v4h-6v6h-4v-6h-6v-4h6z" fill="#fff" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#pp)" />
        </svg>
        <div className="container-x relative pb-16 pt-8 text-white sm:pt-10">
          <div className="text-xs font-semibold text-white/80">
            <Link to="/pharmacies" className="hover:text-white">
              {t('navPharmacies')}
            </Link>{' '}
            / {ph.district}
          </div>
        </div>
      </div>
      <div className="container-x relative -mt-12">
        <div className="card flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="-mt-12 sm:mt-0">
            <div className="rounded-[22px] bg-white p-1.5 shadow-lift sm:shadow-none">
              <PharmacyAvatar ph={ph} size={76} />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{ph.name}</h1>
                <div className="mt-0.5 text-sm text-muted">
                  {ph.chain ? `${CHAINS[ph.chain].name} · ` : ''}
                  {ph.address}
                </div>
              </div>
              <FavButton kind="pharmacy" id={ph.id} className="size-11 shrink-0" />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <OpenBadge hours={ph.hours} />
              <Rating value={ph.rating} count={ph.reviews} />
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-muted">
                <Navigation size={14} /> {fmtDistance(dist, t, lang)} {t('fromYou')}
              </span>
            </div>
          </div>
          <div className="flex gap-2 sm:flex-col">
            <a href={`tel:${ph.phone.replace(/[^\d+]/g, '')}`} className="btn-primary flex-1">
              <Phone size={16} /> {t('call')}
            </a>
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${ph.lat},${ph.lng}`} target="_blank" rel="noreferrer" className="btn-ghost flex-1">
              <Route size={16} /> {t('route')}
            </a>
          </div>
        </div>
      </div>

      <div className="container-x mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Catalog */}
        <section>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="h-section">{t('pharmacyCatalog')}</h2>
              <div className="mt-1 text-sm text-muted">{t('pharmacyItems', { n: offers.length })}</div>
            </div>
            <SelectBox
              value={sort}
              onChange={setSort}
              icon={<ArrowUpDown size={15} />}
              options={[
                { value: 'popular', label: t('sortPopular') },
                { value: 'priceAsc', label: t('sortPriceAsc') },
                { value: 'priceDesc', label: t('sortPriceDesc') },
                { value: 'name', label: t('sortName') },
              ]}
            />
          </div>
          <div className="relative mb-3">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} className="input py-3.5 pl-11 text-base" placeholder={`${t('searchIn')}: ${ph.name}`} />
          </div>
          <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1">
            <button onClick={() => setCat('all')} className={cx('chip py-1.5 text-xs', cat === 'all' && 'chip-active')}>
              {t('allCategories')}
            </button>
            {cats.map((c) => (
              <button key={c.id} onClick={() => setCat(c.id)} className={cx('chip py-1.5 text-xs', cat === c.id && 'chip-active')}>
                {c.name[lang]}
              </button>
            ))}
          </div>
          <div className="mb-4 max-w-xs">
            <Toggle checked={showMissing} onChange={setShowMissing} label={t('showOutOfStock')} />
          </div>
          {products.length ? (
            <div className="grid gap-2.5 xl:grid-cols-2">
              {products.map((m) => (
                <ProductRow key={m.id} med={m} offer={offerMap.get(m.id)} ph={ph} />
              ))}
            </div>
          ) : (
            <div className="card">
              <EmptyState
                icon={<PackageSearch size={28} />}
                title={t('nothingFound')}
                text={t('nothingFoundHint')}
                action={
                  !showMissing && (
                    <button className="btn-soft" onClick={() => setShowMissing(true)}>
                      {t('showOutOfStock')}
                    </button>
                  )
                }
              />
            </div>
          )}
        </section>

        {/* Info */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="h-56 overflow-hidden rounded-3xl shadow-soft ring-1 ring-line/70">
            <PharmacyMap points={[{ id: ph.id, lat: ph.lat, lng: ph.lng, label: ph.name, color: ph.color }]} center={{ lat: ph.lat, lng: ph.lng, zoom: 15 }} activeId={ph.id} />
          </div>
          <div className="card p-5">
            <div className="mb-3 flex items-start gap-2 text-sm">
              <MapPin size={17} className="mt-0.5 shrink-0 text-brand-600" />
              <span>
                <b>{ph.address}</b>
                <span className="block text-muted">{ph.district}</span>
              </span>
            </div>
            <div className="mb-4 flex items-center gap-2 text-sm">
              <Phone size={17} className="shrink-0 text-brand-600" />
              <a href={`tel:${ph.phone.replace(/[^\d+]/g, '')}`} className="font-semibold hover:text-brand-700">
                {ph.phone}
              </a>
            </div>
            <div className="label flex items-center gap-1.5">
              <Clock size={13} /> {t('hours')}
            </div>
            <div className="space-y-0.5">
              {days.map((d, i) => {
                const h = hoursForDay(ph.hours, i);
                return (
                  <div key={d} className={cx('flex justify-between rounded-xl px-2.5 py-1.5 text-sm', i === now.day && 'bg-brand-50 font-bold text-brand-800')}>
                    <span>
                      {d}
                      {i === now.day && <span className="ml-1 text-xs font-semibold">· {t('today')}</span>}
                    </span>
                    <span className="tabular-nums">{h === 'allDay' ? '00:00–24:00' : h ? `${h[0]}–${h[1]}` : t('dayOff')}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="card p-5">
            <div className="label">{t('features')}</div>
            <div className="grid grid-cols-1 gap-2">
              {ph.features.map((f) => {
                const Icon = FEATURE_ICON[f];
                return (
                  <div key={f} className="flex items-center gap-2.5 text-sm font-medium">
                    <span className="grid size-8 place-items-center rounded-xl bg-brand-50 text-brand-700">
                      <Icon size={16} />
                    </span>
                    {t(`f_${f}`)}
                  </div>
                );
              })}
            </div>
            <div className="mt-4 border-t border-line/70 pt-3 text-xs text-muted">
              {t('priceUpdated', { t: ph.updatedMin < 60 ? t('minAgo', { n: ph.updatedMin }) : t('hAgo', { n: Math.round(ph.updatedMin / 60) }) })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
