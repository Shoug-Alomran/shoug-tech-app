/**
 * Shoug Tech design tokens, aligned with shoug-tech.com ("Cyber original" palette).
 *
 * - `primary` (#b829ea) is the brand purple: use it for fills, marks and large accents.
 *   White text on it passes WCAG AA.
 * - `primaryText` is the purple to use for *small text* on the page background; #b829ea itself
 *   falls just short of 4.5:1 on both backgrounds.
 * - `cyber` is the site's red secondary accent, tuned per scheme to pass AA as text.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const BrandPurple = '#b829ea';

export const Colors = {
  light: {
    text: '#21152F',
    textSecondary: '#5E536B',
    background: '#F8F6FF',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#EFE7F8',
    border: '#E2D8EE',
    primary: BrandPurple,
    primaryText: '#9A16C9',
    primarySoft: '#F3E6FB',
    onPrimary: '#FFFFFF',
    cyber: '#C8001E',
    success: '#28845B',
  },
  dark: {
    text: '#F5F2FA',
    textSecondary: '#A8A3B8',
    background: '#050508',
    backgroundElement: '#12121A',
    backgroundSelected: '#1E1A28',
    border: '#26222F',
    primary: BrandPurple,
    primaryText: '#C95BF0',
    primarySoft: '#2A1236',
    onPrimary: '#FFFFFF',
    cyber: '#FF5C6C',
    success: '#76D7A6',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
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

/** Squarer corners, matching the site's terminal-style cards. */
export const Radius = {
  small: 4,
  medium: 8,
  large: 14,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
/** Readable line length for text-heavy screens. */
export const MaxContentWidth = 800;
/** Page width cap for grid/dashboard screens on iPad and desktop web. */
export const MaxPageWidth = 1120;
/** Window width at which screens switch to multi-column layouts. */
export const WideBreakpoint = 744;
