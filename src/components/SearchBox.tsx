import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Search, Sparkles, Store, X } from 'lucide-react';
import { fmtPrice, medName, useT } from '@/i18n';
import { searchMedicines, searchPharmacies } from '@/lib/search';
import { useCityPharmacies, useCityPriceIndex } from '@/lib/hooks';
import { useApp } from '@/store/app';
import { CATEGORIES } from '@/data/categories';
import { MedThumb } from './MedThumb';
import { PharmacyAvatar } from './PharmacyBits';
import { cx } from './ui';

type Item =
  | { kind: 'med'; id: string; href: string }
  | { kind: 'ph'; id: string; href: string }
  | { kind: 'cat'; id: string; href: string }
  | { kind: 'recent'; q: string; href: string };

export function SearchBox({ size = 'md', autoFocus, initial = '' }: { size?: 'md' | 'lg'; autoFocus?: boolean; initial?: string }) {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const [q, setQ] = useState(initial);
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(-1);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pharmacies = useCityPharmacies();
  const priceIdx = useCityPriceIndex();
  const recent = useApp((s) => s.recentSearches);
  const pushSearch = useApp((s) => s.pushSearch);
  const clearSearches = useApp((s) => s.clearSearches);

  useEffect(() => {
    setQ(initial);
  }, [initial]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => !boxRef.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const hits = useMemo(() => (q.trim().length >= 2 ? searchMedicines(q).slice(0, 6) : []), [q]);
  const phHits = useMemo(() => (q.trim().length >= 2 ? searchPharmacies(q, pharmacies).slice(0, 3) : []), [q, pharmacies]);
  const catHits = useMemo(() => {
    const v = q.trim().toLowerCase();
    if (v.length < 3) return [];
    return CATEGORIES.filter((c) => c.name[lang].toLowerCase().includes(v) || c.keywords.some((k) => k.startsWith(v))).slice(0, 2);
  }, [q, lang]);

  const items: Item[] = useMemo(() => {
    if (q.trim().length < 2) return recent.map((r) => ({ kind: 'recent' as const, q: r, href: `/search?q=${encodeURIComponent(r)}` }));
    return [
      ...catHits.map((c) => ({ kind: 'cat' as const, id: c.id, href: `/search?cat=${c.id}` })),
      ...hits.map((h) => ({ kind: 'med' as const, id: h.med.id, href: `/medicine/${h.med.id}` })),
      ...phHits.map((p) => ({ kind: 'ph' as const, id: p.id, href: `/pharmacy/${p.id}` })),
    ];
  }, [q, recent, hits, phHits, catHits]);

  useEffect(() => {
    setCursor(-1);
  }, [q]);

  const submit = (value = q) => {
    const v = value.trim();
    if (!v) return;
    pushSearch(v);
    setOpen(false);
    inputRef.current?.blur();
    navigate(`/search?q=${encodeURIComponent(v)}`);
  };

  const go = (it: Item) => {
    if (it.kind === 'recent') return submit(it.q);
    if (q.trim()) pushSearch(q.trim());
    setOpen(false);
    inputRef.current?.blur();
    navigate(it.href);
  };

  const lg = size === 'lg';
  const showDropdown = open && items.length > 0;
  const fuzzy = hits.length > 0 && hits.every((h) => h.fuzzy);

  return (
    <div ref={boxRef} className="relative w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (cursor >= 0 && items[cursor]) go(items[cursor]);
          else submit();
        }}
        className={cx(
          'flex items-center gap-2 bg-white ring-1 transition focus-within:ring-2 focus-within:ring-brand-500',
          lg ? 'rounded-[22px] p-2 pl-5 shadow-lift ring-line' : 'rounded-2xl p-1 pl-3.5 ring-line',
        )}
      >
        <Search size={lg ? 22 : 18} className="shrink-0 text-muted" />
        <input
          ref={inputRef}
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setCursor((c) => Math.min(items.length - 1, c + 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setCursor((c) => Math.max(-1, c - 1));
            } else if (e.key === 'Escape') setOpen(false);
          }}
          placeholder={lg ? t('searchPlaceholder') : t('searchPlaceholderShort')}
          className={cx('min-w-0 flex-1 bg-transparent font-medium placeholder:text-muted/70 focus:outline-none', lg ? 'py-2.5 text-base sm:text-lg' : 'py-1.5 text-sm')}
          aria-label={t('navSearch')}
        />
        {q && (
          <button type="button" onClick={() => setQ('')} className="rounded-full p-1 text-muted hover:bg-canvas" aria-label={t('clear')}>
            <X size={16} />
          </button>
        )}
        <button className={cx('btn-primary shrink-0', lg ? 'rounded-2xl px-6 py-3 text-base' : 'rounded-xl px-3.5 py-2')}>
          {lg ? t('searchBtn') : <Search size={16} />}
        </button>
      </form>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-x-0 top-full z-[1200] mt-2 overflow-hidden rounded-3xl bg-white p-2 shadow-lift ring-1 ring-line"
          >
            {q.trim().length < 2 ? (
              <div className="flex items-center justify-between px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-wide text-muted">
                {t('recentSearches')}
                <button className="normal-case text-brand-700 hover:underline" onClick={clearSearches}>
                  {t('clear')}
                </button>
              </div>
            ) : (
              fuzzy && <div className="px-3 pb-1 pt-2 text-xs font-semibold text-accent-600">{t('didYouMean')}</div>
            )}
            {items.map((it, i) => {
              const active = i === cursor;
              const base = cx('flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition', active ? 'bg-brand-50' : 'hover:bg-canvas');
              if (it.kind === 'recent')
                return (
                  <button key={it.q} className={base} onMouseDown={(e) => e.preventDefault()} onClick={() => go(it)}>
                    <Clock size={16} className="text-muted" />
                    <span className="text-sm font-medium">{it.q}</span>
                  </button>
                );
              if (it.kind === 'cat') {
                const c = CATEGORIES.find((x) => x.id === it.id)!;
                return (
                  <button key={it.id} className={base} onMouseDown={(e) => e.preventDefault()} onClick={() => go(it)}>
                    <span className="grid size-10 place-items-center rounded-xl" style={{ background: `${c.color}1a`, color: c.color }}>
                      <Sparkles size={18} />
                    </span>
                    <span className="flex-1 text-sm">
                      <span className="font-bold">{c.name[lang]}</span>
                      <span className="block text-xs text-muted">{t('category')}</span>
                    </span>
                  </button>
                );
              }
              if (it.kind === 'ph') {
                const p = pharmacies.find((x) => x.id === it.id)!;
                return (
                  <button key={it.id} className={base} onMouseDown={(e) => e.preventDefault()} onClick={() => go(it)}>
                    <PharmacyAvatar ph={p} size={40} />
                    <span className="min-w-0 flex-1 text-sm">
                      <span className="block truncate font-bold">{p.name}</span>
                      <span className="block truncate text-xs text-muted">{p.address}</span>
                    </span>
                    <Store size={16} className="text-muted" />
                  </button>
                );
              }
              const h = hits.find((x) => x.med.id === it.id)!;
              const stat = priceIdx.get(it.id);
              return (
                <button key={it.id} className={base} onMouseDown={(e) => e.preventDefault()} onClick={() => go(it)}>
                  <MedThumb med={h.med} size="sm" className="size-10!" />
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block truncate font-bold">{medName(h.med, lang)}</span>
                    <span className="block truncate text-xs text-muted">
                      {t(`form_${h.med.form}`)} · {h.med.dose !== '—' ? h.med.dose : h.med.manufacturer}
                      {h.bySymptom && <span className="text-brand-700"> · {t('bySymptom')}</span>}
                    </span>
                  </span>
                  <span className="shrink-0 text-right text-sm">
                    {stat ? (
                      <>
                        <span className="block font-bold">
                          {t('from')} {fmtPrice(stat.min, lang)}
                        </span>
                        <span className="block text-xs text-muted">{stat.count === 1 ? t('inPharmacies1') : t('inPharmacies', { n: stat.count })}</span>
                      </>
                    ) : (
                      <span className="text-xs font-semibold text-muted">{t('notAvailable')}</span>
                    )}
                  </span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
