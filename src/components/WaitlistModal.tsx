import { useState } from 'react';
import { BellRing, Check, MessageCircle, Smartphone } from 'lucide-react';
import type { Medicine, Pharmacy } from '@/types';
import { fmtPrice, medName, useT } from '@/i18n';
import { useWaitlist } from '@/store/waitlist';
import { useApp } from '@/store/app';
import { useToast } from '@/store/toast';
import { Modal, cx } from './ui';
import { MedThumb } from './MedThumb';

export function useSubscription(medId: string) {
  const cityId = useApp((s) => s.cityId);
  return useWaitlist((s) => s.subs.find((x) => x.medId === medId && x.cityId === cityId && x.status === 'waiting'));
}

export function WaitlistModal({
  open,
  onClose,
  med,
  pharmacy,
}: {
  open: boolean;
  onClose: () => void;
  med: Medicine;
  pharmacy?: Pharmacy;
}) {
  const { t, lang } = useT();
  const cityId = useApp((s) => s.cityId);
  const subscribe = useWaitlist((s) => s.subscribe);
  const unsubscribe = useWaitlist((s) => s.unsubscribe);
  const sub = useSubscription(med.id);
  const push = useToast((s) => s.push);

  const [where, setWhere] = useState<'any' | 'this'>(pharmacy ? 'this' : 'any');
  const [maxPrice, setMaxPrice] = useState('');
  const [channel, setChannel] = useState<'push' | 'sms'>('push');

  const name = medName(med, lang);

  return (
    <Modal open={open} onClose={onClose} title={t('waitTitle')}>
      <div className="mb-5 flex items-center gap-3 rounded-2xl bg-canvas p-3">
        <MedThumb med={med} size="sm" />
        <div className="min-w-0">
          <div className="truncate font-bold">{name}</div>
          <div className="text-xs text-muted">
            {med.dose !== '—' ? `${med.dose} · ` : ''}
            {med.packCount} {t(`f_${med.packUnit}`)} · ~{fmtPrice(med.basePrice, lang)}
          </div>
        </div>
      </div>

      {sub ? (
        <div className="text-center">
          <div className="mx-auto mb-3 grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
            <BellRing size={26} />
          </div>
          <div className="font-bold">{t('subscribed')}</div>
          <p className="mt-1 text-sm text-muted">{t('waitText', { name })}</p>
          <div className="mt-5 flex gap-2">
            <button
              className="btn-ghost flex-1"
              onClick={() => {
                unsubscribe(sub.id);
                onClose();
              }}
            >
              {t('unsubscribe')}
            </button>
            <button className="btn-primary flex-1" onClick={onClose}>
              {t('close')}
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            subscribe({
              medId: med.id,
              cityId,
              pharmacyId: where === 'this' && pharmacy ? pharmacy.id : null,
              maxPrice: maxPrice ? Number(maxPrice.replace(',', '.')) : null,
              channel,
            });
            push(t('subscribed'), { action: { label: t('tabWaitlist'), href: '/profile?tab=waitlist' } });
            onClose();
          }}
        >
          <p className="mb-5 text-sm text-muted">{t('waitText', { name })}</p>

          {pharmacy && (
            <fieldset className="mb-4">
              <legend className="label">{t('waitWhere')}</legend>
              <div className="grid gap-2">
                {(['this', 'any'] as const).map((w) => (
                  <label
                    key={w}
                    className={cx(
                      'flex cursor-pointer items-center gap-3 rounded-2xl p-3 text-sm font-semibold ring-1 transition',
                      where === w ? 'bg-brand-50 ring-brand-400' : 'ring-line hover:bg-canvas',
                    )}
                  >
                    <input type="radio" className="accent-brand-600" checked={where === w} onChange={() => setWhere(w)} />
                    {w === 'this' ? t('waitThisPharmacy', { name: pharmacy.name }) : t('waitAnyPharmacy')}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <label className="mb-4 block">
            <span className="label">{t('waitMaxPrice')}</span>
            <div className="relative">
              <input
                className="input pr-14"
                inputMode="decimal"
                placeholder={String(Math.round(med.basePrice * 1.1))}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value.replace(/[^\d.,]/g, ''))}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">TMT</span>
            </div>
          </label>

          <fieldset className="mb-6">
            <legend className="label">{t('waitChannel')}</legend>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['push', t('channelPush'), Smartphone],
                  ['sms', t('channelSms'), MessageCircle],
                ] as const
              ).map(([v, label, Icon]) => (
                <button
                  type="button"
                  key={v}
                  onClick={() => setChannel(v)}
                  className={cx(
                    'flex items-center gap-2 rounded-2xl p-3 text-left text-sm font-semibold ring-1 transition',
                    channel === v ? 'bg-brand-50 ring-brand-400' : 'ring-line hover:bg-canvas',
                  )}
                >
                  <Icon size={17} className="text-brand-600" />
                  <span className="flex-1">{label}</span>
                  {channel === v && <Check size={16} className="text-brand-600" />}
                </button>
              ))}
            </div>
          </fieldset>

          <button className="btn-primary w-full py-3">
            <BellRing size={17} />
            {t('subscribe')}
          </button>
        </form>
      )}
    </Modal>
  );
}
