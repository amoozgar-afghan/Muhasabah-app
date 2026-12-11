import type { DateKey, Item, ItemId, Preset, Schedule, Weekday, ZikrPickerCategory } from './types';

const daily: Schedule = { type: 'daily' };

type ZRow = [
  id: string,
  title: string,
  arabic: string,
  cat: 'O' | 'E',
  x: number,
  pc: ZikrPickerCategory,
  schedule?: Schedule,
  reps?: number,
];

const Z: ZRow[] = [
  ['morning-azkar', 'Morning azkar', 'أَذْكَارُ الصَّبَاحِ', 'O', 1, 'morningEvening'],
  ['evening-azkar', 'Evening azkar', 'أَذْكَارُ الْمَسَاءِ', 'O', 1, 'morningEvening'],
  ['sayyid-istighfar', 'Sayyid al-Istighfar', 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ', 'E', 2, 'morningEvening'],
  ['hasbiyallah', 'Hasbiyallah', 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ', 'E', 2, 'morningEvening'],
  ['radeetu', 'Radeetu billahi rabba', 'رَضِيتُ بِاللَّهِ رَبًّا وَبِالْإِسْلَامِ دِينًا وَبِمُحَمَّدٍ نَبِيًّا', 'E', 2, 'morningEvening'],
  ['bismillah-la-yadurr', 'Bismillah alladhi la yadurr', 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ', 'E', 2, 'morningEvening'],
  ['ayat-kursi-salah', 'Ayat al-Kursi after salah', 'آيَةُ الْكُرْسِيِّ', 'O', 5, 'afterSalah'],
  ['tasbih-salah', 'Tasbih after salah', 'سُبْحَانَ اللَّهِ · الْحَمْدُ لِلَّهِ · اللَّهُ أَكْبَرُ', 'O', 5, 'afterSalah'],
  ['before-sleep', 'Before sleep', 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', 'O', 1, 'beforeSleep'],
  ['surah-mulk', 'Surah Al-Mulk', 'سُورَةُ الْمُلْكِ', 'E', 1, 'beforeSleep'],
  ['baqarah-end', 'Last two ayat of Al-Baqarah', 'آخِرُ سُورَةِ الْبَقَرَةِ', 'E', 1, 'beforeSleep'],
  ['istighfar', 'Istighfar', 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', 'E', 3, 'anytime'],
  ['subhanallah-bihamdihi', 'SubhanAllahi wa bihamdihi', 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', 'E', 1, 'anytime'],
  ['la-hawla', 'La hawla wa la quwwata illa billah', 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', 'E', 1, 'anytime'],
  ['tahlil', 'La ilaha illallah wahdahu', 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ', 'E', 1, 'anytime'],
  ['salawat', 'Salawat on the Prophet ﷺ', 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ', 'E', 1, 'anytime'],
  ['salawat-friday', 'Salawat on Friday', 'الصَّلَاةُ عَلَى النَّبِيِّ يَوْمَ الْجُمُعَةِ', 'E', 1, 'anytime', { type: 'weekdays', days: [5] }],
  ['la-ilaha-illallah', 'La ilaha illallah', 'لَا إِلَٰهَ إِلَّا اللَّهُ', 'E', 1, 'anytime'],
  ['subhanallah-azim', 'SubhanAllahi wa bihamdihi, SubhanAllahil Azim', 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ', 'E', 1, 'anytime'],
  ['astaghfirullah-azim', 'Astaghfirullah al-Azim', 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ مِنْ كُلِّ ذَنْبٍ وَأَتُوبُ إِلَيْهِ', 'E', 1, 'anytime', undefined, 100],
  ['sleep-azkar', 'Azkar before sleep (Adhkar al-Nawm)', 'أَذْكَارُ النَّوْمِ', 'O', 1, 'beforeSleep'],
  ['ya-hayyu-ya-qayyum', 'Ya Hayyu ya Qayyum', 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ', 'E', 2, 'morningEvening'],
  ['subhanallah-adada-khalqihi', 'SubhanAllahi wa bihamdihi, adada khalqihi', 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ', 'E', 2, 'morningEvening', undefined, 3],
];

export const ZIKR_PRESETS: Preset[] = Z.map(([id, title, arabic, cat, x, pc, schedule, reps]) => ({
  id,
  kind: 'zikr',
  title,
  arabic,
  category: cat === 'O' ? 'obligatory' : 'extra',
  group: 'other',
  timesPerDay: x,
  ...(reps ? { reps } : {}),
  schedule: schedule ?? daily,
  allowQada: false,
  pickerCategory: pc,
}));

const wd = (days: Weekday[]): Schedule => ({ type: 'weekdays', days });

type DRow = [
  id: string,
  title: string,
  arabic: string,
  group: Preset['group'],
  schedule: Schedule,
  allowQada: boolean,
  note?: string,
];

const D: DRow[] = [
  ['tahajjud', 'Tahajjud', 'قِيَامُ اللَّيْلِ', 'night', daily, false, '2 rakah'],
  ['witr', 'Witr', 'صَلَاةُ الْوِتْرِ', 'night', daily, false],
  ['duha', 'Duha', 'صَلَاةُ الضُّحَى', 'night', daily, false],
  ['rawatib', 'Sunnah rawatib', 'السُّنَنُ الرَّوَاتِبُ', 'night', daily, false],
  ['fasting', 'Fasting', 'الصِّيَامُ', 'night', wd([1, 4]), true],
  ['quran', 'Quran recitation', 'تِلَاوَةُ الْقُرْآنِ', 'quran', daily, true, '2 pages'],
  ['kahf', 'Surah Al-Kahf', 'سُورَةُ الْكَهْفِ', 'quran', wd([5]), false, 'Fridays'],
  ['tafseer', 'Tafseer study', 'دِرَاسَةُ التَّفْسِيرِ', 'quran', wd([6, 1, 3]), false, '20 min'],
  ['arabic', 'Arabic learning', 'تَعَلُّمُ الْعَرَبِيَّةِ', 'quran', wd([0, 1, 2, 3, 4]), true, '20 min'],
  ['charity', 'Charity', 'الصَّدَقَةُ', 'charity', { type: 'weeklyAny' }, false],
  ['salat-tasbih', 'Salat al-Tasbih', 'صَلَاةُ التَّسْبِيحِ', 'other', { type: 'weeklyAny' }, false],
  ['dawa', "Da'wa", 'الدَّعْوَةُ إِلَى اللَّهِ', 'other', { type: 'weeklyAny' }, false],
  ['silat-rahim', 'Keeping family ties', 'صِلَةُ الرَّحِمِ', 'charity', { type: 'weeklyAny' }, false, 'Call or visit'],
  ['visit-sick', 'Visiting the sick', 'عِيَادَةُ الْمَرِيضِ', 'charity', { type: 'monthlyAny' }, false],
];

export const DEED_PRESETS: Preset[] = D.map(([id, title, arabic, group, schedule, allowQada, note]) => ({
  id,
  kind: 'deed',
  title,
  arabic,
  note,
  category: 'extra',
  group,
  timesPerDay: 1,
  schedule,
  allowQada,
}));

export const ONBOARDING_PICKS: {
  key: string;
  title: string;
  arabic?: string;
  sub: string;
  presetIds: string[];
  defaultOn: boolean;
}[] = [
  { key: 'morningEvening', title: 'Morning & evening azkar', arabic: 'أَذْكَارُ الصَّبَاحِ وَالْمَسَاءِ', sub: 'After Fajr and after Asr', presetIds: ['morning-azkar', 'evening-azkar'], defaultOn: true },
  { key: 'ayatKursi', title: 'Ayat al-Kursi', arabic: 'آيَةُ الْكُرْسِيِّ', sub: 'After each prayer, 5 times a day', presetIds: ['ayat-kursi-salah'], defaultOn: true },
  { key: 'tahajjud', title: 'Tahajjud', arabic: 'قِيَامُ اللَّيْلِ', sub: 'Night prayer, choose your nights', presetIds: ['tahajjud'], defaultOn: true },
  { key: 'fasting', title: 'Fasting', arabic: 'الصِّيَامُ', sub: 'Mondays & Thursdays', presetIds: ['fasting'], defaultOn: false },
  { key: 'quran', title: 'Quran recitation', arabic: 'تِلَاوَةُ الْقُرْآنِ', sub: '2 pages a day', presetIds: ['quran'], defaultOn: true },
  { key: 'kahf', title: 'Surah Al-Kahf', arabic: 'سُورَةُ الْكَهْفِ', sub: 'Every Friday', presetIds: ['kahf'], defaultOn: false },
  { key: 'charity', title: 'Charity', arabic: 'الصَّدَقَةُ', sub: 'Once a week, any day', presetIds: ['charity'], defaultOn: false },
  { key: 'salatTasbih', title: 'Salat al-Tasbih', arabic: 'صَلَاةُ التَّسْبِيحِ', sub: 'Once a week, any day', presetIds: ['salat-tasbih'], defaultOn: false },
];

const BY_ID: Record<string, Preset> = {};
for (const p of [...ZIKR_PRESETS, ...DEED_PRESETS]) BY_ID[p.id] = p;

export function presetById(id: string): Preset | undefined {
  return BY_ID[id];
}

export function presetToItem(p: Preset, today: DateKey, order: number, id: ItemId, now: number): Item {
  return {
    id,
    kind: p.kind,
    presetId: p.id,
    title: p.title,
    arabic: p.arabic,
    note: p.note,
    category: p.category,
    group: p.group,
    timesPerDay: p.timesPerDay,
    ...(p.reps ? { reps: p.reps } : {}),
    schedule: p.schedule,
    startDate: today,
    active: true,
    allowQada: p.allowQada,
    qadaSince: p.allowQada ? today : undefined,
    order,
    createdAt: now,
  };
}
