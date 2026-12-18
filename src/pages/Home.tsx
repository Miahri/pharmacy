import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowRight, BadgeCheck, BellRing, CalendarCheck, Scale, Search, TrendingDown } from 'lucide-react';
import { CATEGORIES } from '@/data/categories';
import { MEDICINES, medById } from '@/data/medicines';
import { fmtPrice, medName, useT } from '@/i18n';
import { useCity, useCityPharmacies, useCityPriceIndex, useMedOffers, useOrigin } from '@/lib/hooks';
import { distanceKm } from '@/lib/geo';
import { isOpenNow } from '@/lib/hours';
import { useApp } from '@/store/app';
import { SearchBox } from '@/components/SearchBox';
import { MedicineCard } from '@/components/MedicineCard';
import { PharmacyAvatar, PharmacyCard } from '@/components/PharmacyBits';
import { CategoryIcon } from '@/components/CategoryIcon';
import { MedThumb } from '@/components/MedThumb';

const POPULAR_QUERIES = { ru: ['Нурофен', 'Парацетамол', 'Смекта', 'головная боль', 'Витамин D', 'от аллергии'], tk: ['Nurofen', 'Paracetamol', 'Smecta', 'kelle agyry', 'Aquadetrim', 'allergiýa'], en: ['Nurofen', 'Paracetamol', 'Smecta', 'headache', 'Vitamin C', 'allergy'] };

function HeroCompareCard() {
  const { t, lang } = useT();
  const med = medById('nurofen')!;
  const offers = useMedOffers(med.id);
  const top = useMemo(() => [...offers].sort((a, b) => a.price - b.price).slice(0, 3), [offers]);
  if (!top.length) return null;
  const max = Math.max(...offers.map((o) => o.price));
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotate: 2 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ delay: 0.2, type: 'spring', damping: 20 }}
      className="relative hidden w-full max-w-sm lg:block"
    >
      <div className="absolute -left-10 -top-6 rounded-2xl bg-accent-500 px-3 py-2 text-sm font-bold text-white shadow-lift">
        <TrendingDown size={16} className="mr-1 inline" />
        {t('savings', { p: fmtPrice(max - top[0].price, lang) })}
      </div>
      <Link to={`/medicine/${med.id}`} className="block rounded-[28px] bg-white p-5 text-ink shadow-lift">
        <div className="flex items-center gap-3">
          <MedThumb med={med} size="sm" />
          <div>
            <div className="font-extrabold">{medName(med, lang)}</div>
            <div className="text-xs text-muted">
              {t(`form_${med.form}`)} · {med.dose} · {med.packCount} {t('f_pcs')}
            </div>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          {top.map((o, i) => (
            <motion.div
              key={o.pharmacyId}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.12 }}
              className={`flex items-center gap-3 rounded-2xl p-2.5 ${i === 0 ? 'bg-brand-50 ring-1 ring-brand-200' : 'bg-canvas'}`}
            >
              <PharmacyAvatar ph={o.pharmacy} size={34} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold">{o.pharmacy.name}</div>
                <div className="text-[11px] text-muted">{o.pharmacy.district}</div>
              </div>
              <div className="text-right">
                <div className="font-extrabold">{fmtPrice(o.price, lang)}</div>
                {i === 0 && <div className="text-[10px] font-bold uppercase text-brand-700">{t('cheapest')}</div>}
              </div>
            </motion.div>
          ))}
        </div>
        <div className="mt-3 text-center text-xs font-semibold text-muted">+ {t('offersCount', { n: offers.length - 3 })}</div>
      </Link>
    </motion.div>
  );
}

export default function Home() {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const city = useCity();
  const pharmacies = useCityPharmacies();
  const priceIdx = useCityPriceIndex();
  const origin = useOrigin();
  const recentViewed = useApp((s) => s.recentViewed);

  const popular = useMemo(() => [...MEDICINES].sort((a, b) => b.popularity - a.popularity).slice(0, 10), []);
  const nearby = useMemo(
    () =>
      pharmacies
        .filter((p) => isOpenNow(p.hours))
        .map((p) => ({ p, d: distanceKm(origin, p) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 4),
    [pharmacies, origin],
  );
  const openCount = pharmacies.filter((p) => isOpenNow(p.hours)).length;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-950 text-white">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-40 -top-40 size-[520px] rounded-full bg-brand-500/30 blur-3xl" />
          <div className="absolute -right-20 top-20 size-[420px] rounded-full bg-accent-500/20 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 size-[380px] rounded-full bg-brand-300/15 blur-3xl" />
          <svg className="absolute inset-0 h-full w-full opacity-[0.06]" aria-hidden>
            <defs>
              <pattern id="plus" width="44" height="44" patternUnits="userSpaceOnUse">
                <path d="M20 14h4v6h6v4h-6v6h-4v-6h-6v-4h6z" fill="#fff" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#plus)" />
          </svg>
        </div>
        <div className="container-x relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.4fr_1fr] lg:py-20">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-brand-100 ring-1 ring-white/15"
            >
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-300 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-brand-300" />
              </span>
              {city.name[lang]} · {t('openNowCount', { n: openCount })}
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
            >
              {t('heroTitle1')}
              <br />
              <span className="bg-gradient-to-r from-brand-200 via-brand-300 to-accent-400 bg-clip-text text-transparent">{t('heroTitle2')}</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.12 }} className="mt-4 max-w-xl text-base text-white/70 sm:text-lg">
              {t('heroText')}
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }} className="mt-7 max-w-2xl text-ink">
              <SearchBox size="lg" />
            </motion.div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-white/50">{t('popularQueries')}:</span>
              {POPULAR_QUERIES[lang].map((q) => (
                <button
                  key={q}
                  onClick={() => navigate(`/search?q=${encodeURIComponent(q)}`)}
                  className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/90 ring-1 ring-white/10 transition hover:bg-white/20"
                >
                  {q}
                </button>
              ))}
            </div>
            <div className="mt-9 flex flex-wrap gap-x-10 gap-y-4">
              {[
                [pharmacies.length, t('statPharmacies')],
                [MEDICINES.length, t('statMeds')],
                [t('statUpdatedVal'), t('statUpdated')],
              ].map(([v, l]) => (
                <div key={String(l)}>
                  <div className="text-2xl font-black">{v}</div>
                  <div className="text-xs font-medium text-white/50">{l}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            <HeroCompareCard />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-x mt-12">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="h-section">{t('categories')}</h2>
          <Link to="/search" className="text-sm font-semibold text-brand-700 hover:underline">
            {t('seeAll')}
          </Link>
        </div>
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0 lg:grid-cols-7">
          {CATEGORIES.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.02 }}>
              <Link
                to={`/search?cat=${c.id}`}
                className="group flex h-full w-32 shrink-0 flex-col gap-3 rounded-3xl bg-white p-4 shadow-soft ring-1 ring-line/70 transition hover:-translate-y-0.5 hover:shadow-lift sm:w-auto"
              >
                <span className="grid size-11 place-items-center rounded-2xl transition group-hover:scale-110" style={{ background: `${c.color}1a`, color: c.color }}>
                  <CategoryIcon id={c.id} size={22} />
                </span>
                <span className="text-sm font-bold leading-tight">{c.name[lang]}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Popular */}
      <section className="container-x mt-14">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="h-section">{t('popularMeds')}</h2>
          <Link to="/search?sort=popular" className="text-sm font-semibold text-brand-700 hover:underline">
            {t('seeAll')}
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {popular.map((m) => (
            <MedicineCard key={m.id} med={m} stat={priceIdx.get(m.id)} />
          ))}
        </div>
      </section>

      {/* Promos */}
      <section className="container-x mt-14 grid gap-4 md:grid-cols-2">
        <Link to="/medicine/lantus" className="group relative overflow-hidden rounded-[32px] bg-gradient-to-br from-accent-500 to-rose-500 p-7 text-white shadow-lift">
          <BellRing className="absolute -bottom-6 -right-4 size-40 rotate-12 text-white/15 transition group-hover:rotate-0" />
          <div className="mb-3 inline-grid size-11 place-items-center rounded-2xl bg-white/20">
            <BellRing size={22} />
          </div>
          <div className="text-2xl font-black">{t('promoWaitTitle')}</div>
          <p className="mt-2 max-w-sm text-sm text-white/85">{t('promoWaitText')}</p>
          <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold">
            {t('notifyMe')} <ArrowRight size={16} />
          </span>
        </Link>
        <Link to="/medicine/nurofen" className="group relative overflow-hidden rounded-[32px] bg-gradient-to-br from-brand-500 to-brand-800 p-7 text-white shadow-lift">
          <Scale className="absolute -bottom-6 -right-4 size-40 -rotate-12 text-white/15 transition group-hover:rotate-0" />
          <div className="mb-3 inline-grid size-11 place-items-center rounded-2xl bg-white/20">
            <TrendingDown size={22} />
          </div>
          <div className="text-2xl font-black">{t('promoAnalogTitle')}</div>
          <p className="mt-2 max-w-sm text-sm text-white/85">{t('promoAnalogText')}</p>
          <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold">
            {t('analogs')} <ArrowRight size={16} />
          </span>
        </Link>
      </section>

      {/* Nearby */}
      <section className="container-x mt-14">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="h-section">{t('nearbyOpen')}</h2>
          <Link to="/pharmacies" className="text-sm font-semibold text-brand-700 hover:underline">
            {t('seeAll')}
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {nearby.map(({ p, d }) => (
            <PharmacyCard key={p.id} ph={p} distance={d} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="container-x mt-16">
        <h2 className="h-section mb-6">{t('howTitle')}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              [Search, t('how1t'), t('how1d')],
              [Scale, t('how2t'), t('how2d')],
              [CalendarCheck, t('how3t'), t('how3d')],
              [BellRing, t('how4t'), t('how4d')],
            ] as const
          ).map(([Icon, title, text], i) => (
            <div key={title} className="card relative p-6">
              <span className="absolute right-5 top-4 text-5xl font-black text-brand-50">{i + 1}</span>
              <span className="relative mb-4 grid size-12 place-items-center rounded-2xl bg-brand-600 text-white">
                <Icon size={22} />
              </span>
              <div className="relative text-lg font-extrabold">{title}</div>
              <p className="relative mt-1 text-sm text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {recentViewed.length > 0 && (
        <section className="container-x mt-14">
          <h2 className="h-section mb-5">{t('recentlyViewed')}</h2>
          <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
            {recentViewed
              .map((id) => medById(id))
              .filter((m) => !!m)
              .map((m) => (
                <div key={m.id} className="w-44 shrink-0 sm:w-52">
                  <MedicineCard med={m} stat={priceIdx.get(m.id)} />
                </div>
              ))}
          </div>
        </section>
      )}

      <section className="container-x mt-14">
        <div className="flex items-center gap-3 rounded-3xl bg-brand-50 p-5 text-sm text-brand-900 ring-1 ring-brand-100">
          <BadgeCheck className="shrink-0 text-brand-600" />
          {t('footerDisclaimer')}
        </div>
      </section>
    </>
  );
}
