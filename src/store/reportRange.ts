import { create } from 'zustand';
import { todayKey } from '../domain/dates';
import type { DateKey } from '../domain/types';

interface ReportRangeState {
  mode: 'week' | 'month' | 'custom';
  anchor: DateKey;
  from?: DateKey;
  to?: DateKey;
  set(patch: Partial<Pick<ReportRangeState, 'mode' | 'anchor' | 'from' | 'to'>>): void;
}

/** Non-persisted: which range the Report screen shows. */
export const useReportRange = create<ReportRangeState>()((set) => ({
  mode: 'week',
  anchor: todayKey(),
  from: undefined,
  to: undefined,
  set: (patch) => set(patch),
}));
