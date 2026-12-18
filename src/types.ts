export type Lang = 'ru' | 'tk' | 'en';
export type L10n = Record<Lang, string>;

export interface City {
  id: string;
  name: L10n;
  lat: number;
  lng: number;
  zoom: number;
}

export interface Category {
  id: string;
  name: L10n;
  about: L10n;
  color: string;
  keywords: string[];
}

export type Form =
  | 'tablets'
  | 'capsules'
  | 'syrup'
  | 'drops'
  | 'spray'
  | 'ointment'
  | 'cream'
  | 'gel'
  | 'powder'
  | 'solution'
  | 'injection'
  | 'device'
  | 'lozenges'
  | 'effervescent'
  | 'sachet';

export type PackUnit = 'pcs' | 'ml' | 'g';

export interface Medicine {
  id: string;
  name: string;
  nameRu: string;
  inn: string;
  innRu: string;
  form: Form;
  dose: string;
  packCount: number;
  packUnit: PackUnit;
  manufacturer: string;
  country: string;
  category: string;
  rx: boolean;
  basePrice: number;
  /** 0..1 — probability that a pharmacy has it in stock */
  avail: number;
  popularity: number;
}

export type Feature = 'delivery' | 'card' | 'parking' | 'allDay' | 'reservation' | 'consult' | 'accessible';

export type Hours =
  | { allDay: true }
  | { allDay?: false; weekday: [string, string]; sat: [string, string]; sun: [string, string] | null };

export interface Pharmacy {
  id: string;
  cityId: string;
  chain?: string;
  name: string;
  address: string;
  district: string;
  lat: number;
  lng: number;
  phone: string;
  rating: number;
  reviews: number;
  hours: Hours;
  features: Feature[];
  /** multiplier for prices: < 1 cheaper, > 1 pricier */
  priceFactor: number;
  /** share of the catalog the pharmacy carries, 0..1 */
  assortment: number;
  color: string;
  /** minutes since prices/stock were last synced */
  updatedMin: number;
}

export interface Offer {
  pharmacyId: string;
  medId: string;
  price: number;
  qty: number;
}
