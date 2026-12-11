import type { Href } from 'expo-router';

export type GuideStepKey = 'home' | 'muhasabah' | 'qada' | 'report' | 'myList' | 'settings';

export interface GuideStep {
  key: GuideStepKey;
  route: Href;
  /** GuideTarget ids; the spotlight covers all of them. */
  targets: readonly string[];
  /** Optional second spot drawn with a dashed outline (explained by the step's note). */
  dashed?: string;
  radius: number;
  hasNote: boolean;
}

/** The 6-stop first-night guide (Draft 3). Strings: guide.steps.<key>. */
export const GUIDE_STEPS: readonly GuideStep[] = [
  { key: 'home', route: '/(tabs)', targets: ['home.cta'], radius: 20, hasNote: false },
  {
    key: 'muhasabah',
    route: '/(tabs)/muhasabah',
    targets: ['muhasabah.prayers'],
    dashed: 'muhasabah.dates',
    radius: 26,
    hasNote: true,
  },
  { key: 'qada', route: '/(tabs)/qada', targets: ['qada.prayers'], radius: 26, hasNote: true },
  { key: 'report', route: '/(tabs)/report', targets: ['report.range', 'report.bar'], radius: 22, hasNote: false },
  { key: 'myList', route: '/(tabs)/my-list', targets: ['myList.add'], radius: 22, hasNote: false },
  { key: 'settings', route: '/settings', targets: ['settings.top'], radius: 24, hasNote: true },
];
