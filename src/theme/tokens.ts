export type Palette = {
  bg: string; card: string; cardInner: string; archFill: string; nav: string;
  line: string; border: string; text: string; muted: string; navIdle: string;
  brass: string; brassHi: string; onBrass: string; arabic: string;
  masjid: string; alone: string; missed: string; extraTag: string;
  empty: string; emptyCell: string; uncheck: string; qadaTrack: string;
  popover: string; onPopover: string;
  /** Dim layer behind sheets and the guide spotlight. */
  scrim: string;
};

export const dark: Palette = {
  bg: '#0E2420', card: '#15302B', cardInner: '#0E2420', archFill: '#132C27', nav: '#1A3832',
  line: 'rgba(243,234,214,0.07)', border: 'rgba(243,234,214,0.10)',
  text: '#F3EEE3', muted: '#A8BDB4', navIdle: '#9DB5AC',
  brass: '#E2B66B', brassHi: '#F2CF94', onBrass: '#2B1E08', arabic: '#E9CF9C',
  masjid: '#3FCB8E', alone: '#5BA8F0', missed: '#EE6A5F', extraTag: '#8CC4F5',
  empty: '#2F514A', emptyCell: '#2A4A43', uncheck: '#5F7F76', qadaTrack: '#3A2A27',
  popover: '#F3EEE3', onPopover: '#13241F',
  scrim: 'rgba(4,14,12,0.80)',
};

export const light: Palette = {
  bg: '#F6F1E6', card: '#FFFFFF', cardInner: '#F1EBDD', archFill: '#FBF6EA', nav: '#FFFFFF',
  line: 'rgba(14,36,32,0.08)', border: 'rgba(14,36,32,0.12)',
  text: '#13241F', muted: '#5E7169', navIdle: '#7A8C85',
  brass: '#B8862F', brassHi: '#9C7020', onBrass: '#FFFFFF', arabic: '#7A5A1C',
  masjid: '#1F9D67', alone: '#2F7BC4', missed: '#D2473B', extraTag: '#2F7BC4',
  empty: '#D9D2C2', emptyCell: '#E6DFCF', uncheck: '#9AA9A3', qadaTrack: '#F2D9D5',
  popover: '#13241F', onPopover: '#F3EEE3',
  scrim: 'rgba(14,36,32,0.62)',
};

export const radius = { card: 24, sheet: 28, popover: 18, option: 13, input: 14, pill: 999, nav: 26 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 } as const;
export const fonts = {
  title: 'Marcellus_400Regular',
  body: 'PlusJakartaSans_400Regular',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
  arabic: 'Amiri_400Regular',
  arabicBold: 'Amiri_700Bold',
} as const;

/** 8-point star (khatam) polygon points, 24x24 viewBox. */
export const STAR_POINTS =
  '12,0.5 15.37,3.87 20.13,3.87 20.13,8.63 23.5,12 20.13,15.37 20.13,20.13 15.37,20.13 12,23.5 8.63,20.13 3.87,20.13 3.87,15.37 0.5,12 3.87,8.63 3.87,3.87 8.63,3.87';
