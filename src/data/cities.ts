import type { City } from '@/types';

export const CITIES: City[] = [
  { id: 'ashgabat', name: { ru: 'Ашхабад', tk: 'Aşgabat', en: 'Ashgabat' }, lat: 37.9405, lng: 58.3790, zoom: 12 },
  { id: 'arkadag', name: { ru: 'Аркадаг', tk: 'Arkadag', en: 'Arkadag' }, lat: 37.8762, lng: 58.1386, zoom: 14 },
  { id: 'turkmenabat', name: { ru: 'Туркменабад', tk: 'Türkmenabat', en: 'Turkmenabat' }, lat: 39.0733, lng: 63.5786, zoom: 13 },
  { id: 'dashoguz', name: { ru: 'Дашогуз', tk: 'Daşoguz', en: 'Dashoguz' }, lat: 41.8363, lng: 59.9666, zoom: 13 },
  { id: 'mary', name: { ru: 'Мары', tk: 'Mary', en: 'Mary' }, lat: 37.6005, lng: 61.8302, zoom: 13 },
  { id: 'balkanabat', name: { ru: 'Балканабад', tk: 'Balkanabat', en: 'Balkanabat' }, lat: 39.5108, lng: 54.3671, zoom: 13 },
  { id: 'turkmenbashy', name: { ru: 'Туркменбаши', tk: 'Türkmenbaşy', en: 'Turkmenbashi' }, lat: 40.0222, lng: 52.9552, zoom: 13 },
];

export const cityById = (id: string) => CITIES.find((c) => c.id === id) ?? CITIES[0];
