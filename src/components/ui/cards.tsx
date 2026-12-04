import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppIcon } from '@/components/ui/app-icon';
import { Grid, Row } from '@/components/ui/layout';
import { BrandPurple, Radius, Spacing } from '@/constants/theme';
import type { Destination, IconPair, LinkItem, Stat } from '@/content/site';
import { useLocale } from '@/contexts/locale-context';
import { useTheme } from '@/hooks/use-theme';
import { openDestination } from '@/lib/navigation';
import { isSiteUrl } from '@/lib/site-session';

/** Bordered surface with the site's purple corner mark. */
export function Surface({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'accent' }) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.surface,
        tone === 'accent'
          ? { backgroundColor: theme.primarySoft, borderColor: BrandPurple }
          : { backgroundColor: theme.backgroundElement, borderColor: theme.border },
      ]}>
      <CornerMark />
      {children}
    </View>
  );
}

function CornerMark() {
  const { isRTL } = useLocale();
  return (
    <View
      pointerEvents="none"
      style={[styles.cornerMark, isRTL ? styles.cornerMarkRTL : styles.cornerMarkLTR]}
    />
  );
}

type LinkCardProps = {
  title: string;
  description?: string;
  icon: IconPair;
  destination: Destination;
  /** Small text above the title, e.g. a project category. */
  eyebrow?: string;
  /** Extra content under the description. */
  footer?: ReactNode;
  compact?: boolean;
  /** Overrides the default of opening `destination`. */
  onPress?: () => void;
};

/**
 * Pressable card that opens a route or a web page. Shows a directional chevron for in-app
 * routes and an "external" arrow for web pages, and announces the browser hand-off.
 */
export function LinkCard({ title, description, icon, destination, eyebrow, footer, compact, onPress }: LinkCardProps) {
  const theme = useTheme();
  const { isRTL, t } = useLocale();
  // Website pages open in the app's own web screen; only other sites get the "external" arrow.
  const external =
    destination.kind === 'web' && (process.env.EXPO_OS === 'web' || !isSiteUrl(destination.url));
  const trailing: IconPair = external
    ? ['arrow.up.right', 'open_in_new']
    : isRTL
      ? ['chevron.left', 'chevron_left']
      : ['chevron.right', 'chevron_right'];

  return (
    <Pressable
      accessibilityRole={external ? 'link' : 'button'}
      accessibilityLabel={[eyebrow, title, description].filter(Boolean).join('. ')}
      accessibilityHint={external ? t('opensInBrowser') : undefined}
      onPress={onPress ?? (() => openDestination(destination))}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        pressed && { backgroundColor: theme.backgroundSelected },
      ]}>
      <Row style={styles.cardRow}>
        <View style={[styles.iconTile, { backgroundColor: theme.primarySoft }]}>
          <AppIcon icon={icon} color={theme.primaryText} size={20} />
        </View>
        <View style={styles.cardCopy}>
          {eyebrow ? (
            <ThemedText type="caption" themeColor="primaryText">
              {eyebrow}
            </ThemedText>
          ) : null}
          <ThemedText type="heading">{title}</ThemedText>
          {description ? (
            <ThemedText type="small" themeColor="textSecondary">
              {description}
            </ThemedText>
          ) : null}
          {footer}
        </View>
        <AppIcon icon={trailing} color={theme.textSecondary} size={14} />
      </Row>
    </Pressable>
  );
}

/** Grid of `LinkItem`s from the content file. */
export function LinkGrid({
  items,
  minItemWidth,
  maxColumns,
  compact,
}: {
  items: readonly LinkItem[];
  minItemWidth?: number;
  maxColumns?: number;
  compact?: boolean;
}) {
  const { pick } = useLocale();
  return (
    <Grid minItemWidth={minItemWidth} maxColumns={maxColumns}>
      {items.map((item) => (
        <LinkCard
          key={item.id}
          title={pick(item.title)}
          description={item.description ? pick(item.description) : undefined}
          icon={item.icon}
          destination={item.destination}
          compact={compact}
        />
      ))}
    </Grid>
  );
}

export function StatGrid({ stats }: { stats: readonly Stat[] }) {
  const { pick, formatNumber } = useLocale();
  return (
    <Grid minItemWidth={150} maxColumns={4}>
      {stats.map((stat) => (
        <View key={stat.id} style={styles.fill} accessible accessibilityLabel={`${formatNumber(Number(stat.value))} ${pick(stat.label)}`}>
          <Surface>
            <ThemedText type="stat" themeColor="primaryText">
              {formatNumber(Number(stat.value))}
            </ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              {pick(stat.label)}
            </ThemedText>
          </Surface>
        </View>
      ))}
    </Grid>
  );
}

/** Small rounded tag (e.g. "Authorized use only"). */
export function Tag({ children, tone = 'primary' }: { children: string; tone?: 'primary' | 'cyber' }) {
  const theme = useTheme();
  const color = tone === 'cyber' ? theme.cyber : theme.primaryText;
  const { isRTL } = useLocale();
  return (
    <View style={[styles.tag, { borderColor: color, alignSelf: isRTL ? 'flex-end' : 'flex-start' }]}>
      <ThemedText type="caption" style={{ color }}>
        {children}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  surface: {
    flexGrow: 1,
    borderWidth: 1,
    borderRadius: Radius.medium,
    padding: Spacing.three,
    gap: Spacing.one,
    overflow: 'hidden',
  },
  cornerMark: {
    position: 'absolute',
    top: 0,
    width: 14,
    height: 14,
    borderTopWidth: 2,
    borderColor: BrandPurple,
  },
  cornerMarkLTR: {
    left: 0,
    borderLeftWidth: 2,
  },
  cornerMarkRTL: {
    right: 0,
    borderRightWidth: 2,
  },
  card: {
    flexGrow: 1,
    minHeight: 72,
    borderWidth: 1,
    borderRadius: Radius.medium,
    padding: Spacing.three,
    justifyContent: 'center',
  },
  cardCompact: {
    minHeight: 56,
    paddingVertical: Spacing.two,
  },
  cardRow: {
    alignItems: 'center',
    gap: Spacing.three,
  },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: Radius.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardCopy: {
    flex: 1,
    gap: Spacing.half,
  },
  fill: {
    flexGrow: 1,
  },
  tag: {
    borderWidth: 1,
    borderRadius: Radius.small,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
  },
});
