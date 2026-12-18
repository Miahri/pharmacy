import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { CalendarCheck, CircleCheck, Copy, Info, ShoppingBag, Sparkles, Trash } from 'lucide-react';
import { medById } from '@/data/medicines';
import { pharmacyById } from '@/data/pharmacies';
import { staticOffersForPharmacy } from '@/data/inventory';
import { fmtPrice, medName, useT } from '@/i18n';
import { useCityPharmacies } from '@/lib/hooks';
import { useCart, type CartItem } from '@/store/cart';
import { useWaitlist } from '@/store/waitlist';
import { useReservations, type Reservation } from '@/store/reservations';
import { useToast } from '@/store/toast';
import { MedThumb } from '@/components/MedThumb';
import { PharmacyAvatar } from '@/components/PharmacyBits';
import { EmptyState, Modal, OpenBadge, Stepper, cx } from '@/components/ui';
import type { Offer, Pharmacy } from '@/types';

function useOfferLookup() {
  const restock = useWaitlist((s) => s.restock);
  return useMemo(() => {
    return (pharmacyId: string, medId: string): Offer | undefined =>
      restock.find((o) => o.pharmacyId === pharmacyId && o.medId === medId) ??
      staticOffersForPharmacy(pharmacyId).find((o) => o.medId === medId);
  }, [restock]);
}

function Checkout({ ph, items, total, onClose }: { ph: Pharmacy; items: { medId: string; qty: number; price: number }[]; total: number; onClose: () => void }) {
  const { t, lang } = useT();
  const addReservation = useReservations((s) => s.add);
  const clearPharmacy = useCart((s) => s.clearPharmacy);
  const push = useToast((s) => s.push);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+993 ');
  const [pickup, setPickup] = useState<'today' | 'tomorrow'>('today');
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [done, setDone] = useState<Reservation | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: typeof errors = {};
    if (!name.trim()) err.name = t('required');
    if (!/^\+993\s?6\d(\s?\d){6}$/.test(phone.trim())) err.phone = t('invalidPhone');
    setErrors(err);
    if (Object.keys(err).length) return;
    const r: Reservation = {
      code: `DR-${Math.floor(1000 + Math.random() * 9000)}`,
      pharmacyId: ph.id,
      items,
      total,
      name: name.trim(),
      phone: phone.trim(),
      pickup,
      createdAt: Date.now(),
    };
    addReservation(r);
    clearPharmacy(ph.id);
    setDone(r);
  };

  if (done)
    return (
      <div className="text-center">
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300 }} className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-brand-500 text-white">
          <CircleCheck size={32} />
        </motion.div>
        <div className="text-xl font-black">{t('reservedTitle')}</div>
        <p className="mx-auto mt-1 max-w-xs text-sm text-muted">{t('reservedText')}</p>
        <div className="mt-5 rounded-3xl bg-canvas p-5">
          <div className="label">{t('reservationCode')}</div>
          <button
            onClick={() => {
              navigator.clipboard?.writeText(done.code);
              push(done.code, { tone: 'info' });
            }}
            className="inline-flex items-center gap-2 text-4xl font-black tracking-wider text-brand-700"
          >
            {done.code}
            <Copy size={18} className="text-muted" />
          </button>
          <div className="mt-2 text-sm font-semibold">{ph.name}</div>
          <div className="text-xs text-muted">{ph.address}</div>
          <div className="mt-2 text-sm">
            {t('total')}: <b>{fmtPrice(done.total, lang)}</b>
          </div>
        </div>
        <div className="mt-5 flex gap-2">
          <Link to="/profile?tab=reservations" className="btn-ghost flex-1" onClick={onClose}>
            {t('tabReservations')}
          </Link>
          <button className="btn-primary flex-1" onClick={onClose}>
            {t('close')}
          </button>
        </div>
      </div>
    );

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex items-center gap-3 rounded-2xl bg-canvas p-3">
        <PharmacyAvatar ph={ph} size={40} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-bold">{ph.name}</div>
          <div className="truncate text-xs text-muted">{ph.address}</div>
        </div>
        <div className="font-extrabold">{fmtPrice(total, lang)}</div>
      </div>
      <label className="block">
        <span className="label">{t('yourName')}</span>
        <input className={cx('input', errors.name && 'ring-rose-400')} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        {errors.name && <span className="mt-1 block text-xs font-semibold text-rose-600">{errors.name}</span>}
      </label>
      <label className="block">
        <span className="label">{t('phone')}</span>
        <input className={cx('input', errors.phone && 'ring-rose-400')} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="+993 65 12 34 56" />
        {errors.phone && <span className="mt-1 block text-xs font-semibold text-rose-600">{errors.phone}</span>}
      </label>
      <div>
        <span className="label">{t('pickupTime')}</span>
        <div className="grid grid-cols-2 gap-2">
          {(['today', 'tomorrow'] as const).map((p) => (
            <button
              type="button"
              key={p}
              onClick={() => setPickup(p)}
              className={cx('rounded-2xl p-3 text-sm font-semibold ring-1 transition', pickup === p ? 'bg-brand-50 ring-brand-400' : 'ring-line hover:bg-canvas')}
            >
              {p === 'today' ? t('pickupToday') : t('pickupTomorrow')}
            </button>
          ))}
        </div>
      </div>
      <label className="block">
        <span className="label">{t('comment')}</span>
        <textarea className="input min-h-20 resize-none" value={comment} onChange={(e) => setComment(e.target.value)} />
      </label>
      <p className="flex items-start gap-2 text-xs text-muted">
        <Info size={14} className="mt-0.5 shrink-0" /> {t('payOnPickup')}
      </p>
      <button className="btn-primary w-full py-3">
        <CalendarCheck size={17} /> {t('confirm')}
      </button>
    </form>
  );
}

function PharmacyGroup({ ph, items }: { ph: Pharmacy; items: CartItem[] }) {
  const { t, lang } = useT();
  const lookup = useOfferLookup();
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const [checkout, setCheckout] = useState(false);

  const rows = items.map((i) => ({ ...i, med: medById(i.medId)!, offer: lookup(ph.id, i.medId) }));
  const valid = rows.filter((r) => r.offer);
  const total = valid.reduce((a, r) => a + r.offer!.price * r.qty, 0);

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-3 border-b border-line/70 bg-canvas/60 p-4">
        <PharmacyAvatar ph={ph} size={40} />
        <div className="min-w-0 flex-1">
          <Link to={`/pharmacy/${ph.id}`} className="block truncate font-bold hover:text-brand-700">
            {ph.name}
          </Link>
          <div className="truncate text-xs text-muted">{ph.address}</div>
        </div>
        <OpenBadge hours={ph.hours} compact />
      </div>
      <div className="divide-y divide-line/70">
        {rows.map((r) => (
          <div key={r.medId} className="flex items-center gap-3 p-4">
            <Link to={`/medicine/${r.medId}`}>
              <MedThumb med={r.med} size="sm" className="size-14!" />
            </Link>
            <div className="min-w-0 flex-1">
              <Link to={`/medicine/${r.medId}`} className="line-clamp-1 font-bold hover:text-brand-700">
                {medName(r.med, lang)}
              </Link>
              <div className="text-xs text-muted">
                {r.med.dose !== '—' ? `${r.med.dose} · ` : ''}
                {r.med.packCount} {t(`f_${r.med.packUnit}`)}
              </div>
              {r.offer ? (
                <div className="mt-0.5 text-sm font-semibold">{fmtPrice(r.offer.price, lang)}</div>
              ) : (
                <div className="mt-0.5 text-sm font-semibold text-rose-600">{t('notAvailable')}</div>
              )}
            </div>
            <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center">
              <Stepper value={r.qty} max={r.offer?.qty ?? 1} onChange={(v) => setQty(r.medId, ph.id, v)} />
              <div className="hidden w-28 text-right font-extrabold sm:block">{r.offer ? fmtPrice(r.offer.price * r.qty, lang) : '—'}</div>
              <button onClick={() => remove(r.medId, ph.id)} className="rounded-full p-2 text-muted hover:bg-rose-50 hover:text-rose-600" aria-label={t('remove')}>
                <Trash size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/70 p-4">
        <div>
          <div className="text-xs text-muted">{t('reserveIn')} «{ph.name}»</div>
          <div className="text-xl font-black">{fmtPrice(total, lang)}</div>
        </div>
        <button className="btn-primary" disabled={!valid.length} onClick={() => setCheckout(true)}>
          <CalendarCheck size={16} /> {t('reserve')}
        </button>
      </div>
      <Modal open={checkout} onClose={() => setCheckout(false)} title={t('checkoutTitle')}>
        <Checkout ph={ph} items={valid.map((r) => ({ medId: r.medId, qty: r.qty, price: r.offer!.price }))} total={total} onClose={() => setCheckout(false)} />
      </Modal>
    </div>
  );
}

export default function CartPage() {
  const { t, lang } = useT();
  const items = useCart((s) => s.items);
  const moveAll = useCart((s) => s.moveAll);
  const push = useToast((s) => s.push);
  const lookup = useOfferLookup();
  const cityPharmacies = useCityPharmacies();

  const groups = useMemo(() => {
    const m = new Map<string, CartItem[]>();
    for (const i of items) m.set(i.pharmacyId, [...(m.get(i.pharmacyId) ?? []), i]);
    return [...m].map(([id, list]) => ({ ph: pharmacyById(id)!, items: list })).filter((g) => g.ph);
  }, [items]);

  const current = items.reduce((a, i) => a + (lookup(i.pharmacyId, i.medId)?.price ?? 0) * i.qty, 0);
  const count = items.reduce((a, i) => a + i.qty, 0);

  const best = useMemo(() => {
    const need = new Map<string, number>();
    for (const i of items) need.set(i.medId, (need.get(i.medId) ?? 0) + i.qty);
    let bestRes: { ph: Pharmacy; total: number } | null = null;
    for (const ph of cityPharmacies) {
      if (!ph.features.includes('reservation')) continue;
      let total = 0;
      let ok = true;
      for (const [medId, qty] of need) {
        const o = lookup(ph.id, medId);
        if (!o || o.qty < qty) {
          ok = false;
          break;
        }
        total += o.price * qty;
      }
      if (ok && (!bestRes || total < bestRes.total)) bestRes = { ph, total };
    }
    return bestRes;
  }, [items, cityPharmacies, lookup]);

  if (!items.length)
    return (
      <div className="container-x py-10">
        <div className="card">
          <EmptyState
            icon={<ShoppingBag size={28} />}
            title={t('cartEmpty')}
            text={t('cartEmptyHint')}
            action={
              <Link to="/search" className="btn-primary">
                {t('goSearch')}
              </Link>
            }
          />
        </div>
      </div>
    );

  const saving = best ? current - best.total : 0;
  const alreadyBest = groups.length === 1 && best && groups[0].ph.id === best.ph.id;

  return (
    <div className="container-x py-6 sm:py-8">
      <h1 className="mb-6 text-2xl font-black tracking-tight sm:text-3xl">{t('cart')}</h1>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          {groups.length > 1 && (
            <div className="flex items-center gap-2 rounded-2xl bg-amber-50 p-3 text-sm font-medium text-amber-800">
              <Info size={16} className="shrink-0" /> {t('splitWarning')}
            </div>
          )}
          {groups.map((g) => (
            <PharmacyGroup key={g.ph.id} ph={g.ph} items={g.items} />
          ))}
        </div>
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <div className="flex items-center justify-between text-sm text-muted">
              <span>{t('items', { n: count })}</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-bold">{t('total')}</span>
              <span className="text-2xl font-black">{fmtPrice(current, lang)}</span>
            </div>
            <p className="mt-3 text-xs text-muted">{t('payOnPickup')}</p>
          </div>
          {best && saving > 0.5 && !alreadyBest ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-accent-500 to-rose-500 p-5 text-white shadow-lift">
              <Sparkles className="absolute -right-3 -top-3 size-20 text-white/15" />
              <div className="text-lg font-black">{t('optimizerTitle')}</div>
              <p className="mt-1 text-sm text-white/90">
                {t('optimizerText', { name: best.ph.name, p: fmtPrice(best.total, lang), s: fmtPrice(saving, lang) })}
              </p>
              <button
                onClick={() => {
                  moveAll(best.ph.id);
                  push(t('moved', { name: best.ph.name }));
                }}
                className="btn mt-4 w-full bg-white text-accent-600 hover:bg-white/90"
              >
                {t('optimizerBtn')}
              </button>
            </motion.div>
          ) : (
            <div className="flex items-center gap-2 rounded-3xl bg-brand-50 p-4 text-sm font-semibold text-brand-800">
              <CircleCheck size={18} className="shrink-0 text-brand-600" /> {t('optimizerOk')}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
