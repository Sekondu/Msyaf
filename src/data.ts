// ─────────────────────────────────────────────────────────────
// Msyaf data layer: types, constants, seed data, and small helpers.
// Everything the app knows about farms/requests lives here so that
// swapping localStorage for a real backend + TanStack Query later
// only touches store.tsx, not the screens.
// ─────────────────────────────────────────────────────────────

// ---------- types ----------
// A pricing tier now also carries the visit hours for the days painted with it,
// so different days can have different start/end times (like different prices).
export type Tier = { name: string; syp: number; usd: number; start: string; end: string };

// A farm photo or video. `url` is a data URL for now (real uploads come with
// the backend). Up to MAX_MEDIA per farm.
export type Media = { type: 'photo' | 'video'; url: string };
export const MAX_MEDIA = 10;

// avail: month -> day -> tier index into farm.tiers   (a day is "available" only if it has a tier)
// busy:  month -> list of days that are already booked
export type Avail = Record<number, Record<number, number>>;
export type Busy = Record<number, number[]>;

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
};

export type ReqStatus = 'pending' | 'accepted' | 'declined';

export type BookingRequest = {
  id: number;
  farmId: number;
  name: string;
  phone: string;
  people: number;
  m: number; // month
  d: number; // day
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

// The two months the demo runs over. `today` marks which days are in the past.
export const MONTHS: Record<number, { name: string; days: number; firstWd: number; today: number }> = {
  7: { name: 'تموز', days: 31, firstWd: 3, today: 10 },
  8: { name: 'آب', days: 31, firstWd: 6, today: 0 },
};
export const MONTH_NUMS = [7, 8];

export const DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
// Weekday header row for the calendar grid (starts Saturday to match the RTL Syrian week).
export const WD_NAMES = ['سبت', 'أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'];

export const TIER_COLORS = ['#0C7B93', '#F4B840', '#E2643B', '#7B5EA7'];

// Visit-hour options for a tier's start/end (shared by the add-farm + pricing screens).
export const START_OPTS = ['8:00 ص', '9:00 ص', '10:00 ص', '11:00 ص', '12:00 م'];
export const END_OPTS = ['6:00 م', '8:00 م', '9:00 م', '10:00 م', '11:00 م', '12:00 ل'];

// The one lister we log in as for now (matches the seed farms' owner).
export const LISTER = 'أبو العبد';

// ---------- helpers (used across several screens) ----------
export function wdOf(m: number, d: number) {
  return (MONTHS[m].firstWd + d - 1) % 7;
}

// Prices are stored in thousands of SYP; show them as full numbers.
export function fmt(n: number) {
  return (n * 1000).toLocaleString('en-US');
}

export function dayLabel(m: number, d: number) {
  return DAY_NAMES[wdOf(m, d)] + ' ' + d + ' ' + MONTHS[m].name;
}

// Visit hours of a tier, e.g. "10:00 ص – 10:00 م".
export function tierHours(t: Tier) {
  return t.start + ' – ' + t.end;
}

// A tier price of 0 means "بالتواصل" — the lister chose not to publish a price.
export function hasPrice(syp: number) {
  return syp > 0;
}

// How a single day's price renders in the calendar / summaries.
// short=true is for the tiny label under a calendar day.
export function priceLabel(syp: number, short = false) {
  if (syp > 0) return fmt(syp) + ' ل.س';
  return short ? '☎' : 'بالتواصل';
}

// Cheapest published price for a farm. onRequest=true when no tier has a price.
export function startingPrice(farm: Farm) {
  const priced = farm.tiers.filter((t) => t.syp > 0);
  if (priced.length === 0) return { syp: 0, usd: 0, onRequest: true };
  const t = priced.reduce((a, b) => (a.syp <= b.syp ? a : b));
  return { syp: t.syp, usd: t.usd, onRequest: false };
}

export function isPast(m: number, d: number) {
  return m === 7 && d < MONTHS[7].today;
}

// ---------- seed data ----------
// Fill a fresh availability map: weekdays get `wkTier`, Thu/Fri/Sat get `weTier`.
function buildAvail(wkTier: number, weTier: number): Avail {
  const out: Avail = {};
  MONTH_NUMS.forEach((m) => {
    out[m] = {};
    for (let d = 1; d <= MONTHS[m].days; d++) {
      const wd = wdOf(m, d);
      out[m][d] = wd === 4 || wd === 5 || wd === 6 ? weTier : wkTier;
    }
  });
  return out;
}

export function seedFarms(): Farm[] {
  return [
    {
      id: 1, name: 'مزرعة الياسمين', city: 'دير عطية', owner: 'أبو العبد', cap: 30,
      tagline: 'مسبح أوفرفلو مع شلال جداري وقسم للأطفال',
      tiers: [
        { name: 'أيام الأسبوع', syp: 250, usd: 25, start: '10:00 ص', end: '10:00 م' },
        { name: 'نهاية الأسبوع', syp: 400, usd: 40, start: '9:00 ص', end: '11:00 م' },
      ],
      media: [],
      avail: buildAvail(0, 1),
      busy: { 7: [10, 11, 17, 24, 25], 8: [1] },
      amens: ['pool', 'kids-pool', 'waterfall', 'seating', 'salon-ac', 'kitchen', 'mandi', 'hot-water'],
      desc: 'مسبح أوفرفلو مفلتر بعمق متدرّج من متر إلى 210 سم، مع قسم خاص للأطفال وشلال جداري. جلسات ظليلة ومساحة عشب خضراء تناسب العائلات والأصدقاء.',
    },
    {
      id: 2, name: 'مزرعة نبع القلمون', city: 'النبك', owner: 'أبو ليث', cap: 40,
      tagline: 'جلسات مطلة على البساتين ومسبح مدفأ',
      tiers: [
        { name: 'أيام الأسبوع', syp: 300, usd: 30, start: '9:00 ص', end: '11:00 م' },
        { name: 'نهاية الأسبوع', syp: 450, usd: 45, start: '9:00 ص', end: '12:00 ل' },
      ],
      media: [],
      avail: buildAvail(0, 1),
      busy: { 7: [16, 17, 23, 30], 8: [7, 8] },
      amens: ['heated', 'seating', 'salon-ac', 'kitchen', 'bbq', 'mandi', 'playground', 'hot-water', 'power'],
      desc: 'مسبح مدفأ يصلح لكل المواسم، وجلسات خارجية مطلة على بساتين النبك. صالونان منفصلان يناسبان العائلات الكبيرة والمناسبات.',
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
      busy: { 7: [11, 18, 25], 8: [] },
      amens: ['heritage', 'grass', 'pool', 'seating', 'kitchen', 'mandi', 'playground', 'hot-water'],
      desc: 'بيت عربي قديم مرمم بعناية حول أرض ديار مفتوحة، تحيط به أشجار مثمرة وجلسات تراثية. تجربة قلمونية أصيلة بهدوء تام.',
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
      busy: { 7: [17, 18, 24, 31], 8: [14, 15] },
      amens: ['pool', 'waterfall', 'grass', 'playground', 'salon-ac', 'kitchen', 'bbq', 'power', 'hot-water'],
      desc: 'أكبر مساحة عشب طبيعي في المنطقة مع مسبح 12×5 وشلال علوي. مجهزة بالكامل للعائلات: ألعاب أطفال، صالون مكيّف، ومشوى شيمينيه.',
    },
  ];
}

export function seedRequests(): BookingRequest[] {
  return [
    { id: 1, farmId: 1, name: 'أحمد شعبان', phone: '0991 234 567', people: 12, m: 7, d: 18, status: 'pending', ago: 'قبل ساعة', notes: 'عيد ميلاد للأطفال، هل يمكن الوصول باكرًا؟' },
    { id: 2, farmId: 3, name: 'لينا حداد', phone: '0944 555 210', people: 8, m: 7, d: 19, status: 'pending', ago: 'قبل 3 ساعات', notes: '' },
    { id: 3, farmId: 1, name: 'عمر قباني', phone: '0933 777 888', people: 25, m: 8, d: 6, status: 'pending', ago: 'أمس', notes: 'جلسة عائلية كبيرة' },
    { id: 4, farmId: 1, name: 'سامر ونوس', phone: '0955 111 222', people: 15, m: 7, d: 11, status: 'accepted', ago: '', notes: '' },
    { id: 5, farmId: 3, name: 'رنا مارتيني', phone: '0966 333 444', people: 6, m: 7, d: 5, status: 'declined', ago: '', notes: '' },
  ];
}
