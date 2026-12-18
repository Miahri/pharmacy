import type { Hours } from '@/types';

/** Current time in Ashgabat (UTC+5), independent of the visitor's time zone. */
export function ashgabatNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ashgabat',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const dayIdx = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(get('weekday'));
  const minutes = (Number(get('hour')) % 24) * 60 + Number(get('minute'));
  return { day: dayIdx, minutes };
}

const toMin = (s: string) => {
  const [h, m] = s.split(':').map(Number);
  return h * 60 + m;
};

/** Hours for a weekday index (0 = Monday). */
export function hoursForDay(h: Hours, day: number): [string, string] | null | 'allDay' {
  if (h.allDay) return 'allDay';
  if (day <= 4) return h.weekday;
  if (day === 5) return h.sat;
  return h.sun;
}

export type OpenState =
  | { kind: 'allDay' }
  | { kind: 'open'; closes: string; closingSoon: boolean }
  | { kind: 'closed'; opens: string | null; tomorrow: boolean };

export function openState(h: Hours, now = ashgabatNow()): OpenState {
  if (h.allDay) return { kind: 'allDay' };
  const today = hoursForDay(h, now.day);
  if (today && today !== 'allDay') {
    const [o, c] = today;
    if (now.minutes >= toMin(o) && now.minutes < toMin(c)) {
      return { kind: 'open', closes: c, closingSoon: toMin(c) - now.minutes <= 60 };
    }
    if (now.minutes < toMin(o)) return { kind: 'closed', opens: o, tomorrow: false };
  }
  for (let i = 1; i <= 7; i++) {
    const next = hoursForDay(h, (now.day + i) % 7);
    if (next && next !== 'allDay') return { kind: 'closed', opens: next[0], tomorrow: i === 1 };
  }
  return { kind: 'closed', opens: null, tomorrow: false };
}

export const isOpenNow = (h: Hours) => openState(h).kind !== 'closed';
