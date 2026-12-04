import { StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor } from '@/constants/theme';
import { useLocale } from '@/contexts/locale-context';
import { useTheme } from '@/hooks/use-theme';

export type TextVariant = 'display' | 'title' | 'heading' | 'body' | 'small' | 'caption' | 'label' | 'stat';

export type ThemedTextProps = TextProps & {
  type?: TextVariant;
  themeColor?: ThemeColor;
  /** Defaults to the reading edge (left in English, right in Arabic). */
  align?: 'start' | 'center';
};

/**
 * Theme- and direction-aware text. In Arabic it right-aligns every line, removes letter-spacing
 * (tracking breaks Arabic letter joining) and avoids the monospace face (no Arabic glyphs).
 */
export function ThemedText({
  style,
  type = 'body',
  themeColor,
  align = 'start',
  ...rest
}: ThemedTextProps) {
  const theme = useTheme();
  const { isRTL } = useLocale();

  return (
    <Text
      style={[
        { color: theme[themeColor ?? (type === 'label' ? 'primaryText' : 'text')] },
        styles[type],
        // Latin-only treatments: the monospace face has no Arabic glyphs, and tracking breaks
        // Arabic letter joining, so neither is applied in Arabic.
        type === 'label' && !isRTL && styles.labelLatin,
        isRTL && styles.noTracking,
        align === 'center' ? styles.center : isRTL ? styles.rtl : styles.ltr,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  display: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: 800,
    letterSpacing: -0.6,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: 700,
    letterSpacing: -0.3,
  },
  heading: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 700,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: 400,
  },
  small: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: 400,
  },
  caption: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: 500,
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: 700,
  },
  labelLatin: {
    fontFamily: Fonts.mono,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: 600,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  stat: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: 800,
    letterSpacing: -0.5,
  },
  ltr: {
    textAlign: 'left',
  },
  rtl: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  center: {
    textAlign: 'center',
  },
  noTracking: {
    letterSpacing: 0,
  },
});
