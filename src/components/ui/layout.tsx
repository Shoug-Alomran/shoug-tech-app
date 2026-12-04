import { router } from 'expo-router';
import { Children, useState, type PropsWithChildren, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { AppIcon } from '@/components/ui/app-icon';
import { IconButton } from '@/components/ui/icon-button';
import { LanguageToggle } from '@/components/ui/language-toggle';
import { BottomTabInset, BrandPurple, MaxPageWidth, Spacing, WideBreakpoint } from '@/constants/theme';
import { useDirection, useLocale } from '@/contexts/locale-context';
import { useTheme } from '@/hooks/use-theme';
import { useSiteSession } from '@/lib/site-session';

/** True when the window is wide enough for multi-column layouts (iPad, landscape, desktop web). */
export function useIsWide() {
  return useWindowDimensions().width >= WideBreakpoint;
}

/** A horizontal row that starts at the reading edge (mirrors in Arabic). */
export function Row({ style, ...rest }: ViewProps) {
  const { row } = useDirection();
  return <View style={[{ flexDirection: row }, style]} {...rest} />;
}

function AppHeader() {
  const theme = useTheme();
  const { t } = useLocale();
  const session = useSiteSession();
  return (
    <Row style={styles.header}>
      <Row style={styles.brand}>
        <View style={styles.brandMark} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <ThemedText type="heading" style={styles.brandInitials} align="center">
            ST
          </ThemedText>
        </View>
        <View style={styles.brandText}>
          <ThemedText type="heading" accessibilityRole="header">
            {t('shougTech')}
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            {t('siteCaption')}
          </ThemedText>
        </View>
      </Row>
      <Row style={styles.actions}>
        <LanguageToggle />
        <IconButton
          bordered
          icon={session.status === 'signedIn' ? ['person.crop.circle.fill', 'account_circle'] : ['person.crop.circle', 'account_circle']}
          label={t('account')}
          onPress={() => router.navigate('/account')}
        />
      </Row>
    </Row>
  );
}

/** Direction-aware back button for stacked screens. */
function BackButton({ fallback }: { fallback: Parameters<typeof router.navigate>[0] }) {
  const theme = useTheme();
  const { isRTL, t } = useLocale();
  const { start } = useDirection();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('back')}
      hitSlop={8}
      onPress={() => (router.canGoBack() ? router.back() : router.navigate(fallback))}
      style={({ pressed }) => [styles.back, { alignSelf: start }, pressed && { opacity: 0.6 }]}>
      <Row style={styles.backRow}>
        <AppIcon icon={isRTL ? ['chevron.right', 'chevron_right'] : ['chevron.left', 'chevron_left']} color={theme.primaryText} size={16} />
        <ThemedText type="heading" themeColor="primaryText">
          {t('back')}
        </ThemedText>
      </Row>
    </Pressable>
  );
}

/**
 * Standard screen: safe area, scrolling, centered page width and the app header.
 * Pass `backTo` on stacked screens to show a back button (used when there is no history).
 */
export function Screen({
  children,
  backTo,
}: PropsWithChildren<{ backTo?: Parameters<typeof router.navigate>[0] }>) {
  const theme = useTheme();
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.flex, { backgroundColor: theme.background }]}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.page}>
          <AppHeader />
          {backTo ? <BackButton fallback={backTo} /> : null}
          {children}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/** `[ LABEL ]` section marker in the site's terminal style. */
export function SectionLabel({ children, tone = 'primary' }: { children: string; tone?: 'primary' | 'cyber' }) {
  const { isRTL } = useLocale();
  return (
    <ThemedText type="label" themeColor={tone === 'cyber' ? 'cyber' : 'primaryText'}>
      {isRTL ? children : `[ ${children} ]`}
    </ThemedText>
  );
}

/** Titled page section. */
export function Section({ title, children, style }: PropsWithChildren<{ title?: string; style?: StyleProp<ViewStyle> }>) {
  return (
    <View style={[styles.section, style]}>
      {title ? (
        <ThemedText type="title" accessibilityRole="header">
          {title}
        </ThemedText>
      ) : null}
      {children}
    </View>
  );
}

/** Page intro block: section label, display headline and optional supporting lines. */
export function PageIntro({ label, title, children }: PropsWithChildren<{ label: string; title: string }>) {
  return (
    <View style={styles.intro}>
      <SectionLabel>{label}</SectionLabel>
      <ThemedText type="display" accessibilityRole="header">
        {title}
      </ThemedText>
      {children}
    </View>
  );
}

/**
 * Responsive grid: as many columns as fit `minItemWidth` (capped by `maxColumns`).
 * Measures its own width so cards size exactly on phones, iPads in either orientation and web.
 */
export function Grid({
  children,
  minItemWidth = 300,
  maxColumns = 3,
  gap = Spacing.two,
}: {
  children: ReactNode;
  minItemWidth?: number;
  maxColumns?: number;
  gap?: number;
}) {
  const [width, setWidth] = useState(0);
  const { row } = useDirection();
  const columns = width ? Math.max(1, Math.min(maxColumns, Math.floor((width + gap) / (minItemWidth + gap)))) : 1;
  const itemWidth = width ? (width - gap * (columns - 1)) / columns : '100%';

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ flexDirection: row, flexWrap: 'wrap', gap }}>
      {Children.map(children, (child) => (
        <View style={{ width: itemWidth }}>{child}</View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    paddingBottom: Platform.OS === 'web' ? 104 : BottomTabInset + Spacing.four,
  },
  page: {
    width: '100%',
    maxWidth: MaxPageWidth,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    gap: Spacing.five,
  },
  header: {
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  actions: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  brand: {
    flexShrink: 1,
    alignItems: 'center',
    gap: Spacing.two,
  },
  brandMark: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BrandPurple,
  },
  brandInitials: {
    color: '#FFFFFF',
    fontWeight: 800,
  },
  brandText: {
    flexShrink: 1,
  },
  section: {
    gap: Spacing.three,
  },
  back: {
    minHeight: 44,
    justifyContent: 'center',
    marginBottom: -Spacing.three,
  },
  backRow: {
    alignItems: 'center',
    gap: Spacing.one,
  },
  intro: {
    gap: Spacing.three,
  },
});
