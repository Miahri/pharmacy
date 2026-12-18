import { useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router';
import { ArrowUpDown, PackageSearch, SlidersHorizontal, Sparkles } from 'lucide-react';
import type { Form } from '@/types';
import { CATEGORIES, categoryById } from '@/data/categories';
import { medName, useT } from '@/i18n';
import { searchMedicines, searchPharmacies } from '@/lib/search';
import { useCityPharmacies, useCityPriceIndex, useOrigin } from '@/lib/hooks';
import { distanceKm } from '@/lib/geo';
import { MedicineCard } from '@/components/MedicineCard';
import { PharmacyCard } from '@/components/PharmacyBits';
import { CategoryIcon } from '@/components/CategoryIcon';
import { EmptyState, Modal, SelectBox, Toggle, cx } from '@/components/ui';

type Sort = 'relevance' | 'popular' | 'priceAsc' | 'priceDesc' | 'availability' | 'name';
type Rx = 'any' | 'otc' | 'rx';

const FORMS: Form[] = ['tablets', 'capsules', 'syrup', 'drops', 'spray', 'ointment', 'cream', 'gel', 'powder', 'solution', 'effervescent', 'sachet', 'lozenges', 'injection', 'device'];

export default function SearchPage() {
  const { t, lang } = useT();
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const priceIdx = useCityPriceIndex();
  const pharmacies = useCityPharmacies();
  const origin = useOrigin();

  const q = params.get('q') ?? '';
  const cat = params.get('cat') ?? '';
  const sort = (params.get('sort') as Sort) || (q ? 'relevance' : 'popular');
  const rx = (params.get('rx') as Rx) || 'any';
  const inStock = params.get('stock') === '1';
  const maxPrice = params.get('max') ?? '';
  const forms = (params.get('form') ?? '').split(',').filter(Boolean) as Form[];

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === '') next.delete(k);
      else next.set(k, v);
    }
    setParams(next, { replace: true });
  };

  const hits = useMemo(() => searchMedicines(q), [q]);
  const fuzzyOnly = q && hits.length > 0 && hits.every((h) => h.fuzzy);

  const results = useMemo(() => {
    const max = maxPrice ? Number(maxPrice) : null;
    let list = hits.filter(({ med }) => {
      if (cat && med.category !== cat) return false;
      if (rx === 'otc' && med.rx) return false;
      if (rx === 'rx' && !med.rx) return false;
      if (forms.length && !forms.includes(med.form)) return false;
      const st = priceIdx.get(med.id);
      if (inStock && !st) return false;
      if (max != null && (!st || st.min > max)) return false;
      return true;
    });
    const minOf = (id: string) => priceIdx.get(id)?.min ?? Infinity;
    const cmp: Record<Sort, (a: (typeof list)[0], b: (typeof list)[0]) => number> = {
      relevance: (a, b) => b.score - a.score,
      popular: (a, b) => b.med.popularity - a.med.popularity,
      priceAsc: (a, b) => minOf(a.med.id) - minOf(b.med.id),
      priceDesc: (a, b) => (priceIdx.get(b.med.id)?.min ?? -1) - (priceIdx.get(a.med.id)?.min ?? -1),
      availability: (a, b) => (priceIdx.get(b.med.id)?.count ?? 0) - (priceIdx.get(a.med.id)?.count ?? 0),
      name: (a, b) => medName(a.med, lang).localeCompare(medName(b.med, lang)),
    };
    list = [...list].sort(cmp[sort]);
    return list;
  }, [hits, cat, rx, forms, inStock, maxPrice, sort, priceIdx, lang]);

  const phHits = useMemo(
    () =>
      q
        ? searchPharmacies(q, pharmacies)
            .map((p) => ({ p, d: distanceKm(origin, p) }))
            .slice(0, 3)
        : [],
    [q, pharmacies, origin],
  );

  const category = cat ? categoryById(cat) : undefined;
  const title = q ? `«${q}»` : category ? category.name[lang] : t('navCatalog');
  const activeFilters = (rx !== 'any' ? 1 : 0) + (inStock ? 1 : 0) + (maxPrice ? 1 : 0) + forms.length;

  const sortOptions: { value: Sort; label: string }[] = [
    ...(q ? [{ value: 'relevance' as Sort, label: t('sortRelevance') }] : []),
    { value: 'popular', label: t('sortPopular') },
    { value: 'priceAsc', label: t('sortPriceAsc') },
    { value: 'priceDesc', label: t('sortPriceDesc') },
    { value: 'availability', label: t('sortAvailability') },
    { value: 'name', label: t('sortName') },
  ];

  const filtersUi = (
    <div className="space-y-6">
      <div>
        <div className="label">{t('category')}</div>
        <div className="flex flex-wrap gap-1.5 lg:flex-col lg:flex-nowrap lg:gap-0.5">
          <button
            onClick={() => update({ cat: null })}
            className={cx('rounded-xl px-3 py-2 text-left text-sm font-semibold transition', !cat ? 'bg-brand-50 text-brand-700' : 'hover:bg-canvas')}
          >
            {t('allCategories')}
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => update({ cat: c.id })}
              className={cx('flex items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold transition', cat === c.id ? 'bg-brand-50 text-brand-700' : 'hover:bg-canvas')}
            >
              <span style={{ color: c.color }}>
                <CategoryIcon id={c.id} size={16} />
              </span>
              {c.name[lang]}
            </button>
          ))}
        </div>
      </div>
      <div>
        <Toggle checked={inStock} onChange={(v) => update({ stock: v ? '1' : null })} label={t('onlyInStock')} />
      </div>
      <div>
        <div className="label">{t('prescription')}</div>
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-canvas p-1">
          {(
            [
              ['any', t('any')],
              ['otc', t('otc')],
              ['rx', t('rx')],
            ] as const
          ).map(([v, l]) => (
            <button
              key={v}
              onClick={() => update({ rx: v === 'any' ? null : v })}
              className={cx('rounded-xl px-2 py-2 text-xs font-bold transition', rx === v ? 'bg-white shadow-sm' : 'text-muted')}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="label" htmlFor="max-price">
          {t('priceTo')}
        </label>
        <input id="max-price" className="input" inputMode="numeric" placeholder="100" value={maxPrice} onChange={(e) => update({ max: e.target.value.replace(/\D/g, '') })} />
      </div>
      <div>
        <div className="label">{t('forms')}</div>
        <div className="flex flex-wrap gap-1.5">
          {FORMS.map((f) => {
            const on = forms.includes(f);
            return (
              <button
                key={f}
                onClick={() => update({ form: (on ? forms.filter((x) => x !== f) : [...forms, f]).join(',') })}
                className={cx('rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition', on ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white ring-line hover:ring-brand-300')}
              >
                {t(`form_${f}`)}
              </button>
            );
          })}
        </div>
      </div>
      {activeFilters > 0 && (
        <button className="btn-ghost w-full" onClick={() => update({ rx: null, stock: null, max: null, form: null })}>
          {t('resetFilters')}
        </button>
      )}
    </div>
  );

  return (
    <div className="container-x py-6 sm:py-8">
      <div className="mb-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{title}</h1>
            <div className="mt-1 text-sm text-muted">{t('results', { n: results.length })}</div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setFiltersOpen(true)} className="btn-ghost lg:hidden">
              <SlidersHorizontal size={16} />
              {t('filters')}
              {activeFilters > 0 && <span className="grid size-5 place-items-center rounded-full bg-brand-600 text-[11px] text-white">{activeFilters}</span>}
            </button>
            <SelectBox value={sort} onChange={(v) => update({ sort: v })} options={sortOptions} icon={<ArrowUpDown size={15} />} />
          </div>
        </div>
        {category && <p className="mt-2 max-w-2xl text-sm text-muted">{category.about[lang]}</p>}
        {fuzzyOnly && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-accent-50 px-3 py-1.5 text-xs font-semibold text-accent-600">
            <Sparkles size={14} /> {t('didYouMean')}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="card sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto p-4">{filtersUi}</div>
        </aside>

        <div>
          {phHits.length > 0 && (
            <div className="mb-6">
              <div className="label">{t('pharmacies')}</div>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {phHits.map(({ p, d }) => (
                  <PharmacyCard key={p.id} ph={p} distance={d} />
                ))}
              </div>
            </div>
          )}
          {results.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
              {results.map(({ med }) => (
                <MedicineCard key={med.id} med={med} stat={priceIdx.get(med.id)} />
              ))}
            </div>
          ) : (
            !phHits.length && (
              <div className="card">
                <EmptyState
                  icon={<PackageSearch size={28} />}
                  title={t('nothingFound')}
                  text={t('nothingFoundHint')}
                  action={
                    <Link to="/search" className="btn-primary">
                      {t('allCategories')}
                    </Link>
                  }
                />
              </div>
            )
          )}
        </div>
      </div>

      <Modal open={filtersOpen} onClose={() => setFiltersOpen(false)} title={t('filters')}>
        {filtersUi}
        <button className="btn-primary mt-6 w-full py-3" onClick={() => setFiltersOpen(false)}>
          {t('apply')} · {results.length}
        </button>
      </Modal>
    </div>
  );
}
