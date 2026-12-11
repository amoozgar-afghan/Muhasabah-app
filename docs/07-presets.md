# 07 · Preset content

Put this in `src/domain/presets.ts` as typed data. Arabic is shown as a short title line, not the full text of long azkar (no Quran text in V1). **Elias should proof-read the Arabic and the defaults before the demo.**

Field shorthand: `cat` = category (O = obligatory, E = extra), `x` = timesPerDay, `sched` = schedule, `pc` = picker category for azkar (`morningEvening`, `afterSalah`, `beforeSleep`, `anytime`).

## Azkar presets
| id | Title | Arabic | cat | x | sched | pc |
|---|---|---|---|---|---|---|
| `morning-azkar` | Morning azkar | أَذْكَارُ الصَّبَاحِ | O | 1 | daily | morningEvening |
| `evening-azkar` | Evening azkar | أَذْكَارُ الْمَسَاءِ | O | 1 | daily | morningEvening |
| `sayyid-istighfar` | Sayyid al-Istighfar | اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ | E | 2 | daily | morningEvening |
| `hasbiyallah` | Hasbiyallah | حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ | E | 2 | daily | morningEvening |
| `radeetu` | Radeetu billahi rabba | رَضِيتُ بِاللَّهِ رَبًّا وَبِالْإِسْلَامِ دِينًا وَبِمُحَمَّدٍ نَبِيًّا | E | 2 | daily | morningEvening |
| `bismillah-la-yadurr` | Bismillah alladhi la yadurr | بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ | E | 2 | daily | morningEvening |
| `ayat-kursi-salah` | Ayat al-Kursi after salah | آيَةُ الْكُرْسِيِّ | O | 5 | daily | afterSalah |
| `tasbih-salah` | Tasbih after salah | سُبْحَانَ اللَّهِ · الْحَمْدُ لِلَّهِ · اللَّهُ أَكْبَرُ | O | 5 | daily | afterSalah |
| `before-sleep` | Before sleep | بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا | O | 1 | daily | beforeSleep |
| `surah-mulk` | Surah Al-Mulk | سُورَةُ الْمُلْكِ | E | 1 | daily | beforeSleep |
| `baqarah-end` | Last two ayat of Al-Baqarah | آخِرُ سُورَةِ الْبَقَرَةِ | E | 1 | daily | beforeSleep |
| `istighfar` | Istighfar | أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ | E | 3 | daily | anytime |
| `subhanallah-bihamdihi` | SubhanAllahi wa bihamdihi | سُبْحَانَ اللَّهِ وَبِحَمْدِهِ | E | 1 | daily | anytime |
| `la-hawla` | La hawla wa la quwwata illa billah | لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ | E | 1 | daily | anytime |
| `tahlil` | La ilaha illallah wahdahu | لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ | E | 1 | daily | anytime |
| `salawat` | Salawat on the Prophet ﷺ | اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ | E | 1 | daily | anytime |
| `salawat-friday` | Salawat on Friday | الصَّلَاةُ عَلَى النَّبِيِّ يَوْمَ الْجُمُعَةِ | E | 1 | weekdays [5] | anytime |

"x times a day" means *occasions* (e.g. after each of 5 prayers), never repetition count.

## Good deed presets
| id | Title | Arabic | cat | group | sched (default) | allowQada | note |
|---|---|---|---|---|---|---|---|
| `tahajjud` | Tahajjud | قِيَامُ اللَّيْلِ | E | night | daily (option: chosen nights) | false | 2 rakah |
| `witr` | Witr | صَلَاةُ الْوِتْرِ | E | night | daily | false | (Hanafi users may switch to Obligatory) |
| `duha` | Duha | صَلَاةُ الضُّحَى | E | night | daily | false | |
| `rawatib` | Sunnah rawatib | السُّنَنُ الرَّوَاتِبُ | E | night | daily | false | |
| `fasting` | Fasting | الصِّيَامُ | E | night | weekdays [1,4] (options: hijriDays [13,14,15], daily+period, custom weekdays) | true | |
| `quran` | Quran recitation | تِلَاوَةُ الْقُرْآنِ | E | quran | daily | true | 2 pages |
| `kahf` | Surah Al-Kahf | سُورَةُ الْكَهْفِ | E | quran | weekdays [5] | false | Fridays |
| `tafseer` | Tafseer study | دِرَاسَةُ التَّفْسِيرِ | E | quran | weekdays [6,1,3] | false | 20 min |
| `arabic` | Arabic learning | تَعَلُّمُ الْعَرَبِيَّةِ | E | quran | weekdays [0,1,2,3,4] | true | 20 min |
| `charity` | Charity | الصَّدَقَةُ | E | charity | weeklyAny | false | |
| `salat-tasbih` | Salat al-Tasbih | صَلَاةُ التَّسْبِيحِ | E | other | weeklyAny (option: monthlyAny) | false | |
| `dawa` | Da'wa | الدَّعْوَةُ إِلَى اللَّهِ | E | other | weeklyAny | false | |
| `silat-rahim` | Keeping family ties | صِلَةُ الرَّحِمِ | E | charity | weeklyAny | false | Call or visit |
| `visit-sick` | Visiting the sick | عِيَادَةُ الْمَرِيضِ | E | charity | monthlyAny | false | |

## Onboarding picks → presets
| Card | Creates |
|---|---|
| Morning & evening azkar | `morning-azkar`, `evening-azkar` |
| Ayat al-Kursi | `ayat-kursi-salah` |
| Tahajjud | `tahajjud` |
| Fasting | `fasting` (Mon & Thu) |
| Quran recitation | `quran` |
| Surah Al-Kahf | `kahf` |
| Charity | `charity` |
| Salat al-Tasbih | `salat-tasbih` |

## Onboarding card subtitles (`ONBOARDING_PICKS`)
| key | title | sub | presetIds | defaultOn |
|---|---|---|---|---|
| `morningEvening` | Morning & evening azkar | After Fajr and after Asr | morning-azkar, evening-azkar | yes |
| `ayatKursi` | Ayat al-Kursi | After each prayer, 5 times a day | ayat-kursi-salah | yes |
| `tahajjud` | Tahajjud | Night prayer, choose your nights | tahajjud | yes |
| `fasting` | Fasting | Mondays & Thursdays | fasting | no |
| `quran` | Quran recitation | 2 pages a day | quran | yes |
| `kahf` | Surah Al-Kahf | Every Friday | kahf | no |
| `charity` | Charity | Once a week, any day | charity | no |
| `salatTasbih` | Salat al-Tasbih | Once a week, any day | salat-tasbih | no |

Arabic on these cards = the preset's `arabic`. Proofreading status: checked by Claude on 10 Dec (no errors found), **still needs a native check by Elias** before the demo.

## Strings that carry meaning (keep wording)
- Hadith line: حَاسِبُوا أَنْفُسَكُمْ قَبْلَ أَنْ تُحَاسَبُوا — "Take account of yourselves before you are taken to account." (attributed to Umar ibn al-Khattab رضي الله عنه)
- Reminder title: "Time for Muhasabah" · body: "Review today and plan tomorrow."
- Day-done toast: "Muhasabah done for tonight. May Allah accept."
- Qada empty: "Nothing to make up. Alhamdulillah."

## Added 11 Dec (Elias)
| id | Title | Arabic | Type | Times/day | Repeat |
|---|---|---|---|---|---|
| la-ilaha-illallah | La ilaha illallah | لَا إِلَٰهَ إِلَّا اللَّهُ | Extra · anytime | 1 | |
| subhanallah-azim | SubhanAllahi wa bihamdihi, SubhanAllahil Azim | سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ | Extra · anytime | 1 | |
| astaghfirullah-azim | Astaghfirullah al-Azim | أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ مِنْ كُلِّ ذَنْبٍ وَأَتُوبُ إِلَيْهِ | Extra · anytime | 1 | 100 |
| sleep-azkar | Azkar before sleep (Adhkar al-Nawm) | أَذْكَارُ النَّوْمِ | Obligatory · before sleep | 1 | |
| ya-hayyu-ya-qayyum | Ya Hayyu ya Qayyum | يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ ... | Extra · morning & evening | 2 | |
| subhanallah-adada-khalqihi | SubhanAllahi wa bihamdihi, adada khalqihi | سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ ... | Extra · morning & evening | 2 | 3 |

"Repeat" (`Item.reps`) is a label only: one tick = the whole set (no counter). Any zikr can set it in its form.
