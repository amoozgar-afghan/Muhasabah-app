import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { dark, fonts, light, radius, space, type Palette } from './tokens';

interface ThemeValue {
  colors: Palette;
  scheme: 'dark' | 'light';
  radius: typeof radius;
  space: typeof space;
  fonts: typeof fonts;
  arabicSize: number;
}

const ThemeContext = createContext<ThemeValue | null>(null);

// T03: read from store (useSettings()) once core's store is merged.
const SETTINGS: { theme: 'dark' | 'light' | 'system'; arabicSize: 'normal' | 'large' } = {
  theme: 'dark',
  arabicSize: 'large',
};

/** `forceScheme` is only for the dev gallery's local palette switch. */
export function ThemeProvider({ children, forceScheme }: { children: React.ReactNode; forceScheme?: 'dark' | 'light' }) {
  const system = useColorScheme();
  const { theme, arabicSize } = SETTINGS;
  const scheme: 'dark' | 'light' = forceScheme ?? (theme === 'system' ? (system === 'light' ? 'light' : 'dark') : theme);
  const value = useMemo<ThemeValue>(
    () => ({
      colors: scheme === 'dark' ? dark : light,
      scheme,
      radius,
      space,
      fonts,
      arabicSize: arabicSize === 'large' ? 20 : 16,
    }),
    [scheme, arabicSize],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const v = useContext(ThemeContext);
  if (!v) throw new Error('useTheme must be used inside ThemeProvider');
  return v;
}
