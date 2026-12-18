import type { Medicine, Pharmacy } from '@/types';
import { MEDICINES } from '@/data/medicines';
import { CATEGORIES } from '@/data/categories';

const CYR: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};
const TK: Record<string, string> = { ä: 'a', ň: 'n', ö: 'o', ş: 's', ü: 'u', ý: 'y', ç: 'c', ž: 'z', ı: 'i' };

export function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[äňöşüýçžı]/g, (c) => TK[c] ?? c)
    .replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{N}\s+-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Loose latin skeleton so that "нурофен" ≈ "nurofen", "ибупрофен" ≈ "ibuprofen". */
export function skeleton(s: string) {
  return normalize(s)
    .replace(/[а-я]/g, (c) => CYR[c] ?? c)
    .replace(/ph/g, 'f')
    .replace(/(ck|c|q)/g, 'k')
    .replace(/[wv]/g, 'v')
    .replace(/[yj]/g, 'i')
    .replace(/x/g, 'ks')
    .replace(/(.)\1+/g, '$1');
}

function levenshtein(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

interface Indexed {
  med: Medicine;
  names: string[];
  inn: string[];
  other: string;
}

const INDEX: Indexed[] = MEDICINES.map((m) => {
  const cat = CATEGORIES.find((c) => c.id === m.category);
  return {
    med: m,
    names: [skeleton(m.name), skeleton(m.nameRu)],
    inn: [skeleton(m.inn), skeleton(m.innRu)],
    other: skeleton(
      [m.manufacturer, ...(cat ? [cat.name.ru, cat.name.tk, cat.name.en, ...cat.keywords] : [])].join(' '),
    ),
  };
});

export interface MedHit {
  med: Medicine;
  score: number;
  fuzzy: boolean;
  bySymptom: boolean;
}

export function searchMedicines(query: string): MedHit[] {
  const q = skeleton(query);
  if (!q) return MEDICINES.map((med) => ({ med, score: med.popularity / 100, fuzzy: false, bySymptom: false }));
  const words = q.split(' ').filter(Boolean);
  const hits: MedHit[] = [];

  for (const it of INDEX) {
    let score = 0;
    let fuzzy = false;
    let bySymptom = false;
    for (const n of it.names) {
      if (n === q) score = Math.max(score, 120);
      else if (n.startsWith(q)) score = Math.max(score, 100);
      else if (n.includes(q)) score = Math.max(score, 75);
    }
    for (const n of it.inn) {
      if (n.startsWith(q)) score = Math.max(score, 70);
      else if (n.includes(q)) score = Math.max(score, 55);
    }
    if (!score && words.every((w) => w.length >= 3 && it.other.includes(w))) {
      score = 35;
      bySymptom = true;
    }
    if (!score && q.length >= 4) {
      const tokens = [...it.names, ...it.inn].flatMap((n) => n.split(' '));
      for (const w of words) {
        for (const t of tokens) {
          const prefix = t.slice(0, Math.max(w.length, 4));
          const d = levenshtein(w, prefix);
          if (d <= (w.length >= 7 ? 2 : 1)) {
            score = Math.max(score, 45 - d * 5);
            fuzzy = true;
          }
        }
      }
    }
    if (score) hits.push({ med: it.med, score: score + it.med.popularity / 100, fuzzy, bySymptom });
  }
  return hits.sort((a, b) => b.score - a.score);
}

export function searchPharmacies(query: string, list: Pharmacy[]) {
  const q = skeleton(query);
  if (!q) return [];
  return list.filter((p) => skeleton(`${p.name} ${p.address} ${p.district}`).includes(q));
}
