// app/context/ThemeContext.tsx
// Provides light/dark mode across the app.
// - Default follows the device system setting (useColorScheme).
// - User can manually override via toggleTheme() or setMode().
// - Preference is persisted to AsyncStorage under key 'bmg_theme_mode'.
//
// Usage:
//   const { isDark, colors, toggleTheme } = useTheme();
//   <View style={{ backgroundColor: colors.background }}>

import React, {
  createContext, useContext, useState, useEffect, useMemo, useCallback,
} from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  LIGHT_COLORS, DARK_COLORS, FONTS, SIZES, SPACING, RADII, SHADOWS, COMPONENT_SIZES,
  moderateScale, verticalScale,
} from '../constants/theme';
import type { ThemeColors } from '../constants/theme';
export { PRIMARY, PRIMARY_LIGHT_LT, PRIMARY_LIGHT_DK, SECONDARY, DANGER, SUCCESS, WARNING, INFO } from '../constants/theme';
export type { ThemeColors } from '../constants/theme';

const STORAGE_KEY = 'bmg_theme_mode';

export type ThemeMode   = 'light' | 'dark' | 'system';

interface ThemeCtx {
  isDark:      boolean;
  mode:        ThemeMode;
  isReady:     boolean;
  colors:      ThemeColors;
  fonts: typeof FONTS;
  sizes: typeof SIZES;
  spacing: typeof SPACING;
  radii: typeof RADII;
  shadows: typeof SHADOWS;
  COLORS: ThemeColors;
  FONTS: typeof FONTS;
  SIZES: typeof COMPONENT_SIZES;
  SHADOWS: typeof SHADOWS;
  moderateScale: (value: number) => number;
  verticalScale: (value: number) => number;
  toggleTheme: () => void;
  setMode:     (m: ThemeMode) => void;
}

const sharedTokens = { fonts: FONTS, sizes: SIZES, spacing: SPACING, radii: RADII, shadows: SHADOWS, FONTS, SIZES: COMPONENT_SIZES, SHADOWS, moderateScale, verticalScale };

const ThemeContext = createContext<ThemeCtx>({
  ...sharedTokens,
  COLORS: LIGHT_COLORS,
  isDark:      false,
  mode:        'system',
  isReady:     false,
  colors:      LIGHT_COLORS,
  toggleTheme: () => {},
  setMode:     () => {},
});

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const system = useColorScheme();                        // 'light' | 'dark' | null
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [isReady, setIsReady] = useState(false);

  // Restore saved preference on boot
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY).then((v) => {
      if (active && (v === 'light' || v === 'dark' || v === 'system')) setModeState(v);
    }).catch(() => {}).finally(() => {
      if (active) setIsReady(true);
    });
    return () => { active = false; };
  }, []);

  const isDark = mode === 'system' ? system === 'dark' : mode === 'dark';
  const colors: ThemeColors = isDark ? DARK_COLORS : LIGHT_COLORS;

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m);
    AsyncStorage.setItem(STORAGE_KEY, m).catch(() => {});
  }, []);

  const toggleTheme = useCallback(() => setMode(isDark ? 'light' : 'dark'), [isDark, setMode]);

  const value = useMemo(
    () => ({ ...sharedTokens, isDark, mode, isReady, colors, COLORS: colors, toggleTheme, setMode }),
    [isDark, mode, isReady, colors, toggleTheme, setMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

/** Use inside any component to get the current theme colours and toggle fn. */
export const useTheme = () => useContext(ThemeContext);
