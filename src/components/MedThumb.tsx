import {
  Droplet,
  FlaskConical,
  GlassWater,
  Candy,
  Package,
  Pill,
  PillBottle,
  SprayCan,
  Syringe,
  Tablets,
  TestTube,
  Thermometer,
} from 'lucide-react';
import type { Medicine } from '@/types';
import { categoryById } from '@/data/categories';
import { cx } from './ui';

const FORM_ICON = {
  tablets: Tablets,
  capsules: Pill,
  syrup: PillBottle,
  drops: Droplet,
  spray: SprayCan,
  ointment: TestTube,
  cream: TestTube,
  gel: TestTube,
  powder: Package,
  solution: FlaskConical,
  injection: Syringe,
  device: Thermometer,
  lozenges: Candy,
  effervescent: GlassWater,
  sachet: Package,
} as const;

export const formIcon = (f: Medicine['form']) => FORM_ICON[f] ?? Pill;

/** Stylised "product pack" so the demo needs no photos. */
export function MedThumb({ med, size = 'md', className }: { med: Medicine; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const color = categoryById(med.category)?.color ?? '#157c6b';
  const Icon = formIcon(med.form);
  const dims = { sm: 'size-12 rounded-2xl', md: 'aspect-[4/3] w-full rounded-3xl', lg: 'aspect-square w-full rounded-[32px]' }[size];
  return (
    <div
      className={cx('relative grid place-items-center overflow-hidden', dims, className)}
      style={{ background: `linear-gradient(140deg, ${color}1f, ${color}0a 60%), #fff` }}
    >
      <div className="absolute -right-6 -top-6 size-24 rounded-full opacity-20" style={{ background: color }} />
      <div className="absolute -bottom-10 -left-8 size-28 rounded-full opacity-10" style={{ background: color }} />
      {size === 'sm' ? (
        <Icon size={22} style={{ color }} />
      ) : (
        <div
          className={cx(
            'relative flex flex-col justify-between rounded-2xl bg-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.25)] ring-1 ring-black/5',
            size === 'lg' ? 'h-[58%] w-[64%] p-5' : 'h-[64%] w-[62%] p-3',
          )}
        >
          <div className="flex items-center justify-between">
            <span className={cx('font-black tracking-tight', size === 'lg' ? 'text-xl' : 'text-[11px]')} style={{ color }}>
              {med.name.split(' ')[0]}
            </span>
            <Icon size={size === 'lg' ? 26 : 15} style={{ color }} />
          </div>
          <div>
            <div className="h-1 w-3/5 rounded-full" style={{ background: color }} />
            <div className={cx('mt-1 font-semibold text-muted', size === 'lg' ? 'text-sm' : 'text-[9px]')}>{med.dose !== '—' ? med.dose : med.manufacturer}</div>
          </div>
          <div className="absolute inset-y-0 right-0 w-1.5 rounded-r-2xl opacity-70" style={{ background: color }} />
        </div>
      )}
    </div>
  );
}
