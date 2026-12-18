import type { Offer } from '@/types';
import { seeded } from '@/lib/rng';
import { MEDICINES } from './medicines';
import { PHARMACIES } from './pharmacies';

function roundPrice(p: number) {
  return Math.round(p * 10) / 10;
}

const byMed = new Map<string, Offer[]>();
const byPharmacy = new Map<string, Offer[]>();

for (const ph of PHARMACIES) {
  const list: Offer[] = [];
  for (const med of MEDICINES) {
    if (med.avail <= 0) continue;
    const chance = Math.min(0.99, med.avail * (0.65 + 0.4 * ph.assortment));
    if (seeded(`${ph.id}|${med.id}|s`) > chance) continue;
    const r = seeded(`${ph.id}|${med.id}|p`);
    const price = roundPrice(med.basePrice * ph.priceFactor * (0.9 + r * 0.22));
    const q = seeded(`${ph.id}|${med.id}|q`);
    const qty = 1 + Math.floor(q * q * 45);
    const offer: Offer = { pharmacyId: ph.id, medId: med.id, price, qty };
    list.push(offer);
    const arr = byMed.get(med.id) ?? [];
    arr.push(offer);
    byMed.set(med.id, arr);
  }
  byPharmacy.set(ph.id, list);
}

export const staticOffersForMed = (medId: string) => byMed.get(medId) ?? [];
export const staticOffersForPharmacy = (pharmacyId: string) => byPharmacy.get(pharmacyId) ?? [];

/** Typical price used when nobody stocks the item (e.g. for waitlist price hints). */
export const referencePrice = (medId: string) => MEDICINES.find((m) => m.id === medId)?.basePrice ?? 0;
