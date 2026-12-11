import { create } from 'zustand';
import { todayKey } from '../domain/dates';
import type { DateKey } from '../domain/types';

interface SelectedDayState {
  /** Day picked in the shared date strip (Muhasabah and My List). */
  date: DateKey;
  /** My List only: "All" days are picked. Muhasabah keeps showing `date`. */
  all: boolean;
  select(date: DateKey): void;
  selectAll(): void;
}

/** Non-persisted: the date strip selection shared by Muhasabah and My List. */
export const useSelectedDay = create<SelectedDayState>()((set) => ({
  date: todayKey(),
  all: false,
  select: (date) => set({ date, all: false }),
  selectAll: () => set({ all: true }),
}));
