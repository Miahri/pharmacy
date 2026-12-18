import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Minus, Plus, Star, X } from 'lucide-react';
import { useT } from '@/i18n';
import { openState } from '@/lib/hours';
import type { Hours } from '@/types';
import { useFav } from '@/store/favorites';
import { useToast } from '@/store/toast';

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ');
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[2000] flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            className={cx(
              'max-h-[92vh] w-full overflow-y-auto rounded-t-[28px] bg-white p-5 shadow-lift sm:rounded-[28px] sm:p-7',
              wide ? 'sm:max-w-2xl' : 'sm:max-w-md',
            )}
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <h3 className="text-lg font-extrabold tracking-tight">{title}</h3>
              <button onClick={onClose} className="-m-1 rounded-full p-1.5 text-muted hover:bg-canvas" aria-label="Close">
                <X size={20} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 grid size-16 place-items-center rounded-3xl bg-brand-50 text-brand-600">{icon}</div>
      <div className="text-lg font-bold">{title}</div>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Rating({ value, count, small }: { value: number; count?: number; small?: boolean }) {
  const { t } = useT();
  return (
    <span className={cx('inline-flex items-center gap-1 font-semibold', small ? 'text-xs' : 'text-sm')}>
      <Star size={small ? 13 : 15} className="fill-amber-400 text-amber-400" />
      {value.toFixed(1)}
      {count != null && <span className="font-medium text-muted">· {t('reviews', { n: count })}</span>}
    </span>
  );
}

export function OpenBadge({ hours, compact }: { hours: Hours; compact?: boolean }) {
  const { t } = useT();
  const st = openState(hours);
  let text: string;
  let tone: string;
  if (st.kind === 'allDay') {
    text = t('open24');
    tone = 'text-brand-700 bg-brand-50';
  } else if (st.kind === 'open') {
    text = st.closingSoon ? t('closingSoon', { t: st.closes }) : t('openUntil', { t: st.closes });
    tone = st.closingSoon ? 'text-amber-700 bg-amber-50' : 'text-brand-700 bg-brand-50';
  } else {
    text = st.opens ? t(st.tomorrow ? 'closedOpensTomorrow' : 'closedOpens', { t: st.opens }) : t('closed');
    tone = 'text-rose-700 bg-rose-50';
  }
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full font-semibold', compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs', tone)}>
      <span className={cx('size-1.5 rounded-full', st.kind === 'closed' ? 'bg-rose-500' : st.kind === 'open' && st.closingSoon ? 'bg-amber-500' : 'bg-brand-500')} />
      {text}
    </span>
  );
}

export function FavButton({ kind, id, className }: { kind: 'med' | 'pharmacy'; id: string; className?: string }) {
  const { t } = useT();
  const active = useFav((s) => (kind === 'med' ? s.meds : s.pharmacies).includes(id));
  const toggle = useFav((s) => (kind === 'med' ? s.toggleMed : s.togglePharmacy));
  const push = useToast((s) => s.push);
  return (
    <button
      aria-label="favorite"
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const on = toggle(id);
        push(t(on ? 'addedFav' : 'removedFav'), { tone: 'info' });
      }}
      className={cx(
        'grid size-9 place-items-center rounded-full bg-white/90 shadow-sm ring-1 ring-line backdrop-blur transition hover:scale-105',
        className,
      )}
    >
      <motion.span key={String(active)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500 }}>
        <Heart size={17} className={active ? 'fill-accent-500 text-accent-500' : 'text-muted'} />
      </motion.span>
    </button>
  );
}

export function Stepper({ value, onChange, max = 99 }: { value: number; onChange: (v: number) => void; max?: number }) {
  return (
    <div className="inline-flex items-center rounded-2xl bg-canvas p-1 ring-1 ring-line">
      <button className="grid size-8 place-items-center rounded-xl hover:bg-white" onClick={() => onChange(value - 1)} aria-label="-">
        <Minus size={15} />
      </button>
      <span className="w-8 text-center text-sm font-bold tabular-nums">{value}</span>
      <button className="grid size-8 place-items-center rounded-xl hover:bg-white disabled:opacity-40" disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="+">
        <Plus size={15} />
      </button>
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-1.5 text-sm font-medium">
      <span>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cx('relative h-6 w-10 shrink-0 rounded-full transition', checked ? 'bg-brand-600' : 'bg-line')}
      >
        <span className={cx('absolute top-0.5 size-5 rounded-full bg-white shadow transition-all', checked ? 'left-[18px]' : 'left-0.5')} />
      </button>
    </label>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode }[];
}) {
  return (
    <div className="inline-flex rounded-2xl bg-white p-1 ring-1 ring-line">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cx(
            'flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold transition',
            value === o.value ? 'bg-ink text-white' : 'text-muted hover:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SelectBox<T extends string>({
  value,
  onChange,
  options,
  icon,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  icon?: ReactNode;
}) {
  return (
    <label className="relative inline-flex items-center rounded-2xl bg-white ring-1 ring-line hover:ring-brand-300">
      {icon && <span className="pointer-events-none absolute left-3 text-muted">{icon}</span>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className={cx('appearance-none bg-transparent py-2.5 pr-9 text-sm font-semibold focus:outline-none', icon ? 'pl-9' : 'pl-4')}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <svg className="pointer-events-none absolute right-3 size-4 text-muted" viewBox="0 0 20 20" fill="currentColor">
        <path d="M5.5 7.5 10 12l4.5-4.5" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </svg>
    </label>
  );
}
