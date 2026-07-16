// ─────────────────────────────────────────────────────────────
// Msyaf data layer: types, constants, seed data, and small helpers.
// Days are real ISO dates ('yyyy-mm-dd') and months are 'yyyy-mm' keys, so this
// mirrors the backend shape — swapping localStorage for TanStack Query later
// only touches store.tsx, not the screens.
// ─────────────────────────────────────────────────────────────

// ---------- types ----------
// A pricing tier carries visit hours per tier, plus an optional deposit amount
// (`prepay`, thousands of SYP; 0/undefined = none).
export type Tier = { name: string; syp: number; usd: number; prepay?: number; start: string; end: string };

// Farm-level deposit policy: the lead time only. Amounts live on each tier; a
// booking's deposit is the sum of its days' tier amounts. null = no deposit.
export type Prepay = { daysBefore: number };

// A farm photo or video. `url` is a data URL for now (real uploads come with
// the backend). Up to MAX_MEDIA per farm.
export type Media = { type: 'photo' | 'video'; url: string };
export const MAX_MEDIA = 10;

// avail: ISO date -> tier index into farm.tiers (a day is "available" only if it has a tier)
// busy:  list of ISO dates already booked
export type Avail = Record<string, number>;
export type Busy = string[];

export type Farm = {
  id: number;
  name: string;
  city: string;
  owner: string;
  cap: number;
  tagline: string;
  media: Media[];
  tiers: Tier[];
  avail: Avail;
  busy: Busy;
  amens: string[];
  desc: string;
  prepay: Prepay | null; // deposit policy, or null
};

export type ReqStatus = 'pending' | 'accepted' | 'declined';

export type BookingRequest = {
  id: number;
  farmId: number;
  name: string;
  phone: string;
  people: number;
  days: string[]; // one or more ISO dates rented in this booking
  status: ReqStatus;
  ago: string;
  notes: string;
};

// ---------- constants ----------
export const AMENITIES = [
  { id: 'pool', label: 'مسبح' },
  { id: 'heated', label: 'مسبح مدفأ' },
  { id: 'kids-pool', label: 'قسم أطفال' },
  { id: 'playground', label: 'ألعاب أطفال' },
  { id: 'bbq', label: 'مشوى' },
  { id: 'mandi', label: 'بير مندي' },
  { id: 'salon-ac', label: 'صالون مكيّف' },
  { id: 'seating', label: 'جلسات خارجية' },
  { id: 'grass', label: 'عشب طبيعي' },
  { id: 'kitchen', label: 'مطبخ مجهز' },
  { id: 'hot-water', label: 'ماء ساخن' },
  { id: 'power', label: 'كهرباء احتياطية' },
  { id: 'heritage', label: 'بيت عربي' },
  { id: 'waterfall', label: 'شلال' },
];

export const AMEN_LABEL: Record<string, string> = {};
AMENITIES.forEach((a) => (AMEN_LABEL[a.id] = a.label));

export const CITIES = ['النبك', 'دير عطية'];
export const CITY_FILTERS = ['الكل', ...CITIES];

// Levantine month names, indexed 1–12.
export const MONTH_NAMES_AR = [
  '', 'كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران',
  'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول',
];

// Day names indexed by JS getDay (0 = Sunday).
export const DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
// Weekday header row for the calendar grid (starts Saturday to match the RTL Syrian week).
export const WD_NAMES = ['سبت', 'أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'];

export const TIER_COLORS = ['#0C7B93', '#F4B840', '#E2643B', '#7B5EA7'];

export const START_OPTS = ['8:00 ص', '9:00 ص', '10:00 ص', '11:00 ص', '12:00 م'];
export const END_OPTS = ['6:00 م', '8:00 م', '9:00 م', '10:00 م', '11:00 م', '12:00 ل'];

// The one lister we log in as for now (matches the seed farms' owner). Their
// mock subscription end caps which months they can list (see listableMonths).
export const LISTER = 'أبو العبد';

// ---------- date helpers ----------
export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function currentYm(): string {
  return todayISO().slice(0, 7);
}
export function ymOf(iso: string): string {
  return iso.slice(0, 7);
}
export function isoOf(ym: string, d: number): string {
  return `${ym}-${String(d).padStart(2, '0')}`;
}
// ym shifted by n months (n can be negative).
export function addMonths(ym: string, n: number): string {
  const [y, m] = ym.split('-').map(Number);
  const dt = new Date(y, m - 1 + n, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}
// Metadata for laying out a month grid.
export function monthMeta(ym: string) {
  const [y, m] = ym.split('-').map(Number);
  return {
    year: y,
    month: m,
    name: MONTH_NAMES_AR[m],
    days: new Date(y, m, 0).getDate(),                 // days in the month
    firstCol: (new Date(y, m - 1, 1).getDay() + 1) % 7, // leading blank cells (Sat-first grid)
  };
}
export function monthLabel(ym: string): string {
  const mm = monthMeta(ym);
  return `${mm.name} ${mm.year}`;
}
// JS getDay (0 = Sun … 6 = Sat) for an ISO date.
export function weekdayOf(iso: string): number {
  return new Date(iso + 'T00:00:00').getDay();
}
export function isPast(iso: string): boolean {
  return iso < todayISO();
}

// The months a lister may list: the current month through their subscription's
// end month (inclusive). Empty if the subscription is missing/already ended.
export function listableMonths(subEnd: string | null): string[] {
  if (!subEnd) return [];
  const end = ymOf(subEnd);
  let ym = currentYm();
  if (end < ym) return [];
  const out: string[] = [];
  while (ym <= end) {
    out.push(ym);
    ym = addMonths(ym, 1);
  }
  return out;
}

// The (non-past) months a farm has any availability in — the visitor's month tabs.
export function farmMonths(farm: Farm): string[] {
  const cur = currentYm();
  return [...new Set(Object.keys(farm.avail).map(ymOf))].filter((ym) => ym >= cur).sort();
}

// ---------- price / label helpers ----------
export function fmt(n: number) {
  return (n * 1000).toLocaleString('en-US');
}
export function tierHours(t: Tier) {
  return t.start + ' – ' + t.end;
}
export function hasPrice(syp: number) {
  return syp > 0;
}
export function priceLabel(syp: number, short = false) {
  if (syp > 0) return fmt(syp) + ' ل.س';
  return short ? '☎' : 'بالتواصل';
}
export function startingPrice(farm: Farm) {
  const priced = farm.tiers.filter((t) => t.syp > 0);
  if (priced.length === 0) return { syp: 0, usd: 0, onRequest: true };
  const t = priced.reduce((a, b) => (a.syp <= b.syp ? a : b));
  return { syp: t.syp, usd: t.usd, onRequest: false };
}

// A single day's label, e.g. "الجمعة 18 تموز".
export function dayLabel(iso: string) {
  const dt = new Date(iso + 'T00:00:00');
  return DAY_NAMES[dt.getDay()] + ' ' + dt.getDate() + ' ' + MONTH_NAMES_AR[dt.getMonth() + 1];
}
// A readable list of booked days.
export function daysLabel(days: string[]) {
  return days.map(dayLabel).join('، ');
}

// Total price of a set of booked days. `hasOnRequest` is true when at least one
// day is priced "بالتواصل" (so the total is partial).
export function daysTotal(farm: Farm, days: string[]) {
  let syp = 0;
  let hasOnRequest = false;
  for (const iso of days) {
    const idx = farm.avail[iso];
    if (idx == null) continue;
    const t = farm.tiers[idx];
    if (t.syp > 0) syp += t.syp;
    else hasOnRequest = true;
  }
  return { syp, hasOnRequest };
}

// Deposit owed for a set of booked days: the sum of each day's tier deposit.
export function prepayTotal(farm: Farm, days: string[]) {
  if (!farm.prepay) return 0;
  let sum = 0;
  for (const iso of days) {
    const idx = farm.avail[iso];
    if (idx != null) sum += farm.tiers[idx].prepay ?? 0;
  }
  return sum;
}

// ---------- seed data ----------
// Mock lister subscription end (~2 months out) — caps the listable months.
export const LISTER_SUB_END = isoOf(addMonths(currentYm(), 2), 28);

// Fill availability for the current + next two months: weekends (Thu/Fri/Sat)
// get `weTier`, other days `wkTier`.
function buildAvail(wkTier: number, weTier: number): Avail {
  const out: Avail = {};
  for (const ym of [currentYm(), addMonths(currentYm(), 1), addMonths(currentYm(), 2)]) {
    const { days } = monthMeta(ym);
    for (let d = 1; d <= days; d++) {
      const iso = isoOf(ym, d);
      const wd = weekdayOf(iso);
      out[iso] = wd === 4 || wd === 5 || wd === 6 ? weTier : wkTier;
    }
  }
  return out;
}

export function seedFarms(): Farm[] {
  const M1 = addMonths(currentYm(), 1); // next month, for demo "busy" days
  return [
    {
      id: 1, name: 'مزرعة الياسمين', city: 'دير عطية', owner: 'أبو العبد', cap: 30,
      tagline: 'مسبح أوفرفلو مع شلال جداري وقسم للأطفال',
      tiers: [
        { name: 'أيام الأسبوع', syp: 250, usd: 25, prepay: 50, start: '10:00 ص', end: '10:00 م' },
        { name: 'نهاية الأسبوع', syp: 400, usd: 40, prepay: 100, start: '9:00 ص', end: '11:00 م' },
      ],
      media: [],
      avail: buildAvail(0, 1),
      busy: [isoOf(M1, 10), isoOf(M1, 11), isoOf(M1, 17)],
      amens: ['pool', 'kids-pool', 'waterfall', 'seating', 'salon-ac', 'kitchen', 'mandi', 'hot-water'],
      desc: 'مسبح أوفرفلو مفلتر بعمق متدرّج من متر إلى 210 سم، مع قسم خاص للأطفال وشلال جداري. جلسات ظليلة ومساحة عشب خضراء تناسب العائلات والأصدقاء.',
      prepay: { daysBefore: 3 },
    },
    {
      id: 2, name: 'مزرعة نبع القلمون', city: 'النبك', owner: 'أبو ليث', cap: 40,
      tagline: 'جلسات مطلة على البساتين ومسبح مدفأ',
      tiers: [
        { name: 'أيام الأسبوع', syp: 300, usd: 30, prepay: 60, start: '9:00 ص', end: '11:00 م' },
        { name: 'نهاية الأسبوع', syp: 450, usd: 45, prepay: 120, start: '9:00 ص', end: '12:00 ل' },
      ],
      media: [],
      avail: buildAvail(0, 1),
      busy: [isoOf(M1, 16), isoOf(M1, 23)],
      amens: ['heated', 'seating', 'salon-ac', 'kitchen', 'bbq', 'mandi', 'playground', 'hot-water', 'power'],
      desc: 'مسبح مدفأ يصلح لكل المواسم، وجلسات خارجية مطلة على بساتين النبك. صالونان منفصلان يناسبان العائلات الكبيرة والمناسبات.',
      prepay: { daysBefore: 5 },
    },
    {
      id: 3, name: 'مزرعة بيت جدّي', city: 'دير عطية', owner: 'أبو العبد', cap: 25,
      tagline: 'بيت عربي قديم بحديقة واسعة وبير مندي',
      tiers: [
        { name: 'سعر موحد', syp: 220, usd: 22, start: '10:00 ص', end: '9:00 م' },
        { name: 'الجمعة والأعياد', syp: 325, usd: 32, start: '10:00 ص', end: '11:00 م' },
      ],
      media: [],
      avail: buildAvail(0, 1),
      busy: [isoOf(M1, 11), isoOf(M1, 18)],
      amens: ['heritage', 'grass', 'pool', 'seating', 'kitchen', 'mandi', 'playground', 'hot-water'],
      desc: 'بيت عربي قديم مرمم بعناية حول أرض ديار مفتوحة، تحيط به أشجار مثمرة وجلسات تراثية. تجربة قلمونية أصيلة بهدوء تام.',
      prepay: null,
    },
    {
      id: 4, name: 'مزرعة الواحة الخضراء', city: 'النبك', owner: 'أبو محمود', cap: 50,
      tagline: 'مساحات عشب واسعة وألعاب أطفال ومشوى حجري',
      tiers: [
        { name: 'أيام الأسبوع', syp: 350, usd: 35, start: '10:00 ص', end: '10:00 م' },
        { name: 'نهاية الأسبوع', syp: 500, usd: 50, start: '9:00 ص', end: '12:00 ل' },
      ],
      media: [],
      avail: buildAvail(0, 1),
      busy: [isoOf(M1, 17), isoOf(M1, 24)],
      amens: ['pool', 'waterfall', 'grass', 'playground', 'salon-ac', 'kitchen', 'bbq', 'power', 'hot-water'],
      desc: 'أكبر مساحة عشب طبيعي في المنطقة مع مسبح 12×5 وشلال علوي. مجهزة بالكامل للعائلات: ألعاب أطفال، صالون مكيّف، ومشوى شيمينيه.',
      prepay: null,
    },
  ];
}

export function seedRequests(): BookingRequest[] {
  const M1 = addMonths(currentYm(), 1);
  return [
    { id: 1, farmId: 1, name: 'أحمد شعبان', phone: '0991 234 567', people: 12, days: [isoOf(M1, 18), isoOf(M1, 19)], status: 'pending', ago: 'قبل ساعة', notes: 'عيد ميلاد للأطفال، هل يمكن الوصول باكرًا؟' },
    { id: 2, farmId: 3, name: 'لينا حداد', phone: '0944 555 210', people: 8, days: [isoOf(M1, 20)], status: 'pending', ago: 'قبل 3 ساعات', notes: '' },
    { id: 3, farmId: 1, name: 'عمر قباني', phone: '0933 777 888', people: 25, days: [isoOf(M1, 6)], status: 'pending', ago: 'أمس', notes: 'جلسة عائلية كبيرة' },
    { id: 4, farmId: 1, name: 'سامر ونوس', phone: '0955 111 222', people: 15, days: [isoOf(M1, 12)], status: 'accepted', ago: '', notes: '' },
    { id: 5, farmId: 3, name: 'رنا مارتيني', phone: '0966 333 444', people: 6, days: [isoOf(M1, 5)], status: 'declined', ago: '', notes: '' },
  ];
}
