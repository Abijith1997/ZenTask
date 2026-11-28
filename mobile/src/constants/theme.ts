import '@/global.css';
import { Platform } from 'react-native';
import { swissPalette } from '@shared';

export const Colors = {
  light: {
    text: swissPalette.black,
    background: swissPalette.white,
    backgroundElement: swissPalette.paper,
    backgroundSelected: swissPalette.rule,
    textSecondary: swissPalette.textSecondary,
  },
  dark: {
    text: swissPalette.white,
    background: swissPalette.black,
    backgroundElement: '#1F2937',
    backgroundSelected: '#374151',
    textSecondary: '#D1D5DB',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'Helvetica Neue',
    serif: 'ui-serif',
    rounded: 'Helvetica Neue',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'sans-serif',
    serif: 'serif',
    rounded: 'sans-serif',
    mono: 'monospace',
  },
  web: {
    sans: '"Helvetica Neue", Helvetica, Arial, sans-serif',
    serif: 'Georgia, serif',
    rounded: '"Helvetica Neue", Helvetica, Arial, sans-serif',
    mono: 'ui-monospace, monospace',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
