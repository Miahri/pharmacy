import type { Feature, Hours, Pharmacy } from '@/types';
import { CITIES } from './cities';

// Demo pharmacies. Names, addresses and phone numbers are fictional.

const HOURS: Record<string, Hours> = {
  '24': { allDay: true },
  std: { weekday: ['08:00', '22:00'], sat: ['09:00', '21:00'], sun: ['09:00', '18:00'] },
  long: { weekday: ['07:30', '23:00'], sat: ['07:30', '23:00'], sun: ['08:00', '23:00'] },
  short: { weekday: ['09:00', '20:00'], sat: ['09:00', '18:00'], sun: null },
  mid: { weekday: ['08:00', '21:00'], sat: ['08:00', '21:00'], sun: ['09:00', '20:00'] },
};

export const CHAINS: Record<string, { name: string; color: string; factor: number }> = {
  sypa: { name: 'Şypa', color: '#0d9488', factor: 0.9 },
  saglyk: { name: 'Saglyk+', color: '#2563eb', factor: 1.0 },
  akderman: { name: 'Ak Derman', color: '#7c3aed', factor: 1.12 },
  bereket: { name: 'Bereket Derman', color: '#ea580c', factor: 0.95 },
};

type Row = [
  id: string,
  chain: string | null,
  name: string,
  address: string,
  district: string,
  lat: number,
  lng: number,
  phone: string,
  rating: number,
  reviews: number,
  hours: keyof typeof HOURS,
  features: Feature[],
  priceFactor: number | null,
  assortment: number,
  color: string | null,
  updatedMin: number,
];

const ASHGABAT: Row[] = [
  ['sypa-magtymguly', 'sypa', 'Şypa №1', 'Magtymguly şaýoly, 72', 'Köpetdag', 37.9386, 58.3772, '+993 12 00-00-01', 4.8, 412, '24', ['card', 'reservation', 'delivery', 'consult', 'accessible'], null, 0.95, null, 4],
  ['sypa-parahat', 'sypa', 'Şypa №2', 'Parahat 2, Bitarap Türkmenistan şaýoly, 118', 'Berkararlyk', 37.9052, 58.3911, '+993 12 00-00-02', 4.6, 238, 'long', ['card', 'reservation', 'parking'], null, 0.85, null, 12],
  ['sypa-howdan', 'sypa', 'Şypa №3', 'Howdan "B", Görogly köçesi, 41', 'Bagtyýarlyk', 37.9671, 58.3368, '+993 12 00-00-03', 4.5, 167, 'std', ['card', 'reservation'], null, 0.8, null, 20],
  ['sypa-arcabil', 'sypa', 'Şypa №4', 'Arçabil şaýoly, 15', 'Berkararlyk', 37.8892, 58.3655, '+993 12 00-00-04', 4.7, 98, 'mid', ['card', 'reservation', 'parking', 'delivery'], null, 0.82, null, 7],
  ['sypa-tekke', 'sypa', 'Şypa №5', 'Atatürk köçesi, 82 (Teke bazar)', 'Köpetdag', 37.9268, 58.4012, '+993 12 00-00-05', 4.4, 301, 'std', ['card', 'reservation'], null, 0.88, null, 15],

  ['saglyk-center', 'saglyk', 'Saglyk+ Merkez', 'Garaşsyzlyk şaýoly, 25', 'Köpetdag', 37.9445, 58.3861, '+993 12 00-00-06', 4.7, 356, '24', ['card', 'reservation', 'consult', 'accessible'], null, 0.97, null, 3],
  ['saglyk-mir', 'saglyk', 'Saglyk+ Mir', 'Mir 2/1, Oguzhan köçesi, 9', 'Berkararlyk', 37.9152, 58.3612, '+993 12 00-00-07', 4.5, 189, 'long', ['card', 'reservation', 'delivery'], null, 0.9, null, 9],
  ['saglyk-bekrewe', 'saglyk', 'Saglyk+ Bekrewe', 'Bekrewe, Hudaýberdiýew köçesi, 3', 'Bagtyýarlyk', 37.9748, 58.3205, '+993 12 00-00-08', 4.3, 74, 'std', ['card', 'parking'], null, 0.75, null, 31],
  ['saglyk-choganly', 'saglyk', 'Saglyk+ Çoganly', 'Çoganly, Bitarap Türkmenistan şaýoly, 410', 'Bagtyýarlyk', 37.9931, 58.3942, '+993 12 00-00-09', 4.6, 112, '24', ['card', 'reservation', 'parking'], null, 0.86, null, 6],

  ['akderman-oguzkent', 'akderman', 'Ak Derman Premium', 'Arçabil şaýoly, 54 (söwda merkezi)', 'Berkararlyk', 37.8988, 58.3792, '+993 12 00-00-10', 4.9, 521, 'long', ['card', 'reservation', 'delivery', 'consult', 'parking', 'accessible'], null, 1.0, null, 2],
  ['akderman-ankara', 'akderman', 'Ak Derman Ankara', 'Ankara köçesi, 17', 'Köpetdag', 37.9321, 58.4205, '+993 12 00-00-11', 4.7, 203, 'mid', ['card', 'reservation', 'delivery', 'consult'], null, 0.93, null, 5],
  ['akderman-berzengi', 'akderman', 'Ak Derman Berzengi', 'Berzengi, Gurbansoltan eje şaýoly, 108', 'Berkararlyk', 37.8913, 58.4057, '+993 12 00-00-12', 4.8, 144, 'std', ['card', 'reservation', 'parking'], null, 0.9, null, 11],

  ['bereket-gulistan', 'bereket', 'Bereket Derman Gülistan', 'Puškin köçesi, 30 (Gülistan bazary)', 'Köpetdag', 37.9376, 58.3913, '+993 12 00-00-13', 4.4, 276, 'mid', ['card', 'reservation'], null, 0.88, null, 18],
  ['bereket-andalyp', 'bereket', 'Bereket Derman Andalyp', 'Andalyp köçesi, 64', 'Köpetdag', 37.9197, 58.4127, '+993 12 00-00-14', 4.2, 133, 'std', ['card'], null, 0.8, null, 44],
  ['bereket-kosi', 'bereket', 'Bereket Derman Köşi', 'Köşi, Türkmenbaşy şaýoly, 212', 'Bagtyýarlyk', 37.9292, 58.3044, '+993 12 00-00-15', 4.5, 81, 'long', ['card', 'parking', 'reservation'], null, 0.78, null, 25],

  ['gulzar', null, 'Gülzar dermanhanasy', 'Galkynyş köçesi, 11', 'Köpetdag', 37.9468, 58.3726, '+993 12 00-00-16', 4.6, 154, 'std', ['card', 'reservation', 'accessible'], 1.04, 0.7, '#db2777', 14],
  ['lukman', null, 'Lukman', 'Parahat 7, Kemine köçesi, 5', 'Berkararlyk', 37.8974, 58.4189, '+993 12 00-00-17', 4.3, 62, 'short', ['reservation'], 0.93, 0.62, '#0891b2', 58],
  ['hekim', null, 'Hekim', 'Nurmuhammet Andalyp köçesi, 2', 'Köpetdag', 37.9235, 58.3894, '+993 12 00-00-18', 4.1, 47, 'short', ['card'], 0.97, 0.6, '#65a30d', 120],
  ['nusay', null, 'Nusaý dermanhanasy', 'Howdan "W", Gündogar köçesi, 27', 'Bagtyýarlyk', 37.9612, 58.3488, '+993 12 00-00-19', 4.5, 96, 'mid', ['card', 'reservation', 'delivery'], 1.02, 0.72, '#ca8a04', 22],
  ['yasyl-yaprak', null, 'Ýaşyl ýaprak', 'Bitarap Türkmenistan şaýoly, 236', 'Berkararlyk', 37.9238, 58.3523, '+993 12 00-00-20', 4.7, 188, '24', ['card', 'reservation', 'consult'], 1.06, 0.76, '#16a34a', 8],
  ['melhem', null, 'Melhem', 'Gaýrat, Gurtly köçesi, 40', 'Bagtyýarlyk', 37.9804, 58.3631, '+993 12 00-00-21', 4.0, 38, 'std', ['parking'], 0.88, 0.58, '#9333ea', 95],
  ['saher-derman', null, 'Şäher dermanhanasy', 'Azady köçesi, 51', 'Köpetdag', 37.9512, 58.3934, '+993 12 00-00-22', 4.4, 211, 'long', ['card', 'reservation', 'accessible'], 1.0, 0.8, '#0284c7', 16],
  ['buzmeyin', null, 'Büzmeýin derman', 'Büzmeýin, Sapar Arapow köçesi, 14', 'Büzmeýin', 37.9585, 58.2611, '+993 12 00-00-23', 4.2, 57, 'mid', ['card', 'parking'], 0.92, 0.65, '#b45309', 37],
  ['dostluk', null, 'Dostluk', 'Oguzhan köçesi, 135', 'Berkararlyk', 37.9085, 58.3501, '+993 12 00-00-24', 4.6, 129, 'std', ['card', 'reservation', 'delivery'], 0.98, 0.7, '#e11d48', 10],
];

const OTHER: Record<string, { names: [string, string | null][]; streets: string[]; code: string }> = {
  arkadag: {
    code: '131',
    names: [['Şypa Arkadag', 'sypa'], ['Saglyk+ Arkadag', 'saglyk'], ['Arkadag dermanhanasy', null], ['Täze döwür', null]],
    streets: ['Arkadag şaýoly, 8', 'Bilim köçesi, 21', 'Saglyk köçesi, 3', 'Täze ýol, 14'],
  },
  turkmenabat: {
    code: '422',
    names: [['Şypa Türkmenabat', 'sypa'], ['Saglyk+ Lebap', 'saglyk'], ['Amyderýa', null], ['Bereket Derman Lebap', 'bereket'], ['Gyzylgaýa', null]],
    streets: ['Magtymguly köçesi, 31', 'Şabende köçesi, 12', 'Puşkin köçesi, 77', 'Seýdi köçesi, 5', 'Garaşsyzlyk köçesi, 48'],
  },
  dashoguz: {
    code: '322',
    names: [['Şypa Daşoguz', 'sypa'], ['Köneürgenç', null], ['Saglyk+ Daşoguz', 'saglyk'], ['Gurbansoltan', null]],
    streets: ['Gurbansoltan eje köçesi, 19', 'Magtymguly köçesi, 52', 'Bagtyýarlyk köçesi, 7', 'Nyýazow köçesi, 101'],
  },
  mary: {
    code: '522',
    names: [['Şypa Mary', 'sypa'], ['Margiana', null], ['Ak Derman Mary', 'akderman'], ['Murgap', null], ['Bereket Derman Mary', 'bereket']],
    streets: ['Molla Nepes köçesi, 22', 'Magtymguly şaýoly, 64', 'Gowşut han köçesi, 9', 'Mollanepes köçesi, 3', 'Seýitnazar Seýdi köçesi, 40'],
  },
  balkanabat: {
    code: '222',
    names: [['Saglyk+ Balkan', 'saglyk'], ['Balkan derman', null], ['Nebitçi', null], ['Şypa Balkanabat', 'sypa']],
    streets: ['Nebitçiler köçesi, 15', 'Magtymguly köçesi, 26', 'Ylymlar köçesi, 4', 'Gurbansoltan eje köçesi, 33'],
  },
  turkmenbashy: {
    code: '243',
    names: [['Hazar derman', null], ['Saglyk+ Türkmenbaşy', 'saglyk'], ['Awaza', null], ['Ak Derman Hazar', 'akderman']],
    streets: ['Atatürk köçesi, 11', 'Hazar köçesi, 58', 'Rahmanow köçesi, 6', 'Awaza ýoly, 2'],
  },
};

function rowToPharmacy(r: Row, cityId: string): Pharmacy {
  const chain = r[1] ? CHAINS[r[1]] : undefined;
  return {
    id: r[0],
    cityId,
    chain: r[1] ?? undefined,
    name: r[2],
    address: r[3],
    district: r[4],
    lat: r[5],
    lng: r[6],
    phone: r[7],
    rating: r[8],
    reviews: r[9],
    hours: HOURS[r[10]],
    features: r[10] === '24' ? [...r[11], 'allDay'] : r[11],
    priceFactor: r[12] ?? chain?.factor ?? 1,
    assortment: r[13],
    color: r[14] ?? chain?.color ?? '#0f766e',
    updatedMin: r[15],
  };
}

const offsets = [
  [0.004, -0.006],
  [-0.007, 0.005],
  [0.009, 0.008],
  [-0.004, -0.01],
  [0.012, -0.002],
];
const hourKeys: (keyof typeof HOURS)[] = ['std', '24', 'mid', 'short', 'long'];
const featureSets: Feature[][] = [
  ['card', 'reservation', 'delivery'],
  ['card', 'reservation', 'parking'],
  ['card'],
  ['reservation', 'consult'],
  ['card', 'reservation', 'accessible'],
];

const otherRows: { row: Row; cityId: string }[] = CITIES.filter((c) => c.id !== 'ashgabat').flatMap((city) => {
  const cfg = OTHER[city.id];
  return cfg.names.map(([name, chain], i) => {
    const [dLat, dLng] = offsets[i % offsets.length];
    const row: Row = [
      `${city.id}-${i + 1}`,
      chain,
      name,
      cfg.streets[i % cfg.streets.length],
      city.name.tk,
      +(city.lat + dLat).toFixed(5),
      +(city.lng + dLng).toFixed(5),
      `+993 ${cfg.code} 00-00-${String(i + 1).padStart(2, '0')}`,
      +(4.1 + ((i * 37) % 9) / 10).toFixed(1),
      30 + ((i * 53) % 140),
      hourKeys[i % hourKeys.length],
      featureSets[i % featureSets.length],
      chain ? null : 0.94 + (i % 3) * 0.05,
      0.6 + (i % 4) * 0.08,
      chain ? null : ['#0891b2', '#16a34a', '#db2777', '#ca8a04'][i % 4],
      5 + i * 17,
    ];
    return { row, cityId: city.id };
  });
});

export const PHARMACIES: Pharmacy[] = [
  ...ASHGABAT.map((r) => rowToPharmacy(r, 'ashgabat')),
  ...otherRows.map(({ row, cityId }) => rowToPharmacy(row, cityId)),
];

const byId = new Map(PHARMACIES.map((p) => [p.id, p]));
export const pharmacyById = (id: string) => byId.get(id);
export const pharmaciesInCity = (cityId: string) => PHARMACIES.filter((p) => p.cityId === cityId);
