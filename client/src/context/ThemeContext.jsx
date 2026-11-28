import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { storage } from '../api';

const THEME_KEY = 'nagarswach_theme';
const ThemeContext = createContext(null);

// Categorical slots (fixed order) and chart chrome, stepped separately for each mode.
const CHART = {
  light: {
    series: ['#5A9B72', '#E28452', '#347A57', '#DE9E36', '#86BFA0', '#2E6948', '#5C8C71', '#C95A5A'],
    grid: '#DCEBE0',
    axis: '#C4DEC9',
    tick: '#62826F',
    surface: '#FFFFFF',
    text: '#263B30',
    textMuted: '#62826F',
    target: '#385545',
  },
  dark: {
    series: ['#86BFA0', '#E28452', '#5A9B72', '#DE9E36', '#A3D4B9', '#4E8C68', '#7BA88F', '#E66767'],
    grid: '#2C4035',
    axis: '#385545',
    tick: '#95BCA6',
    surface: '#1A2921',
    text: '#E8F5EC',
    textMuted: '#95BCA6',
    target: '#86BFA0',
  },
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = storage.get(THEME_KEY) || storage.get('cleancity_theme');
    // Enforce the soft pale green & white environmental theme by default
    if (!saved || saved === 'dark') {
      storage.set(THEME_KEY, 'light');
      return 'light';
    }
    return saved;
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      chart: CHART[theme] || CHART.light,
      toggle: () => {
        setTheme((prev) => {
          const next = prev === 'dark' ? 'light' : 'dark';
          storage.set(THEME_KEY, next);
          return next;
        });
      },
    }),
    [theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

// Waste streams always map to the same categorical slot, in this order.
export const STREAMS = [
  { key: 'dry', label: 'Dry', slot: 0 },
  { key: 'mixed', label: 'Mixed', slot: 1 },
  { key: 'wet', label: 'Wet', slot: 2 },
  { key: 'hazardous', label: 'Hazardous', slot: 3 },
  { key: 'eWaste', label: 'E-Waste', slot: 4 },
];

export function useStreamColors() {
  const { chart } = useTheme();
  return useMemo(() => Object.fromEntries(STREAMS.map((s) => [s.key, chart.series[s.slot]])), [chart]);
}
