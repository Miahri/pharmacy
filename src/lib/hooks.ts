import { useMemo } from 'react';
import { useApp } from '@/store/app';
import { useWaitlist } from '@/store/waitlist';
import { staticOffersForMed, staticOffersForPharmacy } from '@/data/inventory';
import { pharmacyById, pharmaciesInCity } from '@/data/pharmacies';
import { cityById } from '@/data/cities';
import { distanceKm } from './geo';
import type { Offer, Pharmacy } from '@/types';

export function useCity() {
  const cityId = useApp((s) => s.cityId);
  return cityById(cityId);
}

/** Point we measure distances from: the visitor's location if known, else the city centre. */
export function useOrigin() {
  const city = useCity();
  const userLoc = useApp((s) => s.userLoc);
  return useMemo(() => userLoc ?? { lat: city.lat, lng: city.lng }, [userLoc, city]);
}

export function useCityPharmacies() {
  const city = useCity();
  return useMemo(() => pharmaciesInCity(city.id), [city.id]);
}

function merge(base: Offer[], restock: Offer[], pick: (o: Offer) => boolean) {
  const extra = restock.filter(pick);
  if (!extra.length) return base;
  const key = (o: Offer) => `${o.pharmacyId}|${o.medId}`;
  const keys = new Set(extra.map(key));
  return [...base.filter((o) => !keys.has(key(o))), ...extra];
}

export interface CityOffer extends Offer {
  pharmacy: Pharmacy;
  distance: number;
}

export function useMedOffers(medId: string): CityOffer[] {
  const city = useCity();
  const origin = useOrigin();
  const restock = useWaitlist((s) => s.restock);
  return useMemo(() => {
    const all = merge(staticOffersForMed(medId), restock, (o) => o.medId === medId);
    return all
      .map((o) => ({ ...o, pharmacy: pharmacyById(o.pharmacyId)! }))
      .filter((o) => o.pharmacy.cityId === city.id)
      .map((o) => ({ ...o, distance: distanceKm(origin, o.pharmacy) }));
  }, [medId, city.id, origin, restock]);
}

export function usePharmacyOffers(pharmacyId: string): Offer[] {
  const restock = useWaitlist((s) => s.restock);
  return useMemo(
    () => merge(staticOffersForPharmacy(pharmacyId), restock, (o) => o.pharmacyId === pharmacyId),
    [pharmacyId, restock],
  );
}

/** Lookup of min price / count per medicine in the current city. */
export function useCityPriceIndex() {
  const pharmacies = useCityPharmacies();
  const restock = useWaitlist((s) => s.restock);
  return useMemo(() => {
    const idx = new Map<string, { min: number; max: number; count: number }>();
    for (const ph of pharmacies) {
      for (const o of merge(staticOffersForPharmacy(ph.id), restock, (x) => x.pharmacyId === ph.id)) {
        const cur = idx.get(o.medId);
        if (!cur) idx.set(o.medId, { min: o.price, max: o.price, count: 1 });
        else {
          cur.min = Math.min(cur.min, o.price);
          cur.max = Math.max(cur.max, o.price);
          cur.count++;
        }
      }
    }
    return idx;
  }, [pharmacies, restock]);
}
