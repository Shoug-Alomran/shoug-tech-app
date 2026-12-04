import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppIcon } from '@/components/ui/app-icon';
import { Surface } from '@/components/ui/cards';
import { Grid, PageIntro, Row, Screen, Section } from '@/components/ui/layout';
import { BrandPurple, Radius, Spacing } from '@/constants/theme';
import { planner } from '@/content/site';
import { useLocale } from '@/contexts/locale-context';
import { useTheme } from '@/hooks/use-theme';
import { openDestination } from '@/lib/navigation';

export default function PlannerScreen() {
  const theme = useTheme();
  const { t, pick, formatNumber } = useLocale();
  const open = () => openDestination({ kind: 'web', url: planner.url });

  return (
    <Screen>
      <PageIntro label={pick(planner.label)} title={pick(planner.title)}>
        <ThemedText type="body" themeColor="textSecondary">
          {pick(planner.body)}
        </ThemedText>
      </PageIntro>

      <View style={styles.cta}>
        <Pressable
          accessibilityRole="link"
          accessibilityHint={t('opensInBrowser')}
          onPress={open}
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
          <Row style={styles.primaryButtonRow}>
            <AppIcon icon={['calendar', 'calendar_month']} color={theme.onPrimary} size={20} />
            <ThemedText type="heading" style={{ color: theme.onPrimary }} align="center">
              {t('openPlanner')}
            </ThemedText>
          </Row>
        </Pressable>
        <ThemedText type="caption" themeColor="textSecondary">
          {t('plannerNote')}
        </ThemedText>
      </View>

      <Section title={t('howItWorks')}>
        <Grid minItemWidth={220} maxColumns={3}>
          {planner.steps.map((step, index) => (
            <Surface key={step.en}>
              <ThemedText type="label">{`${t('step')} ${formatNumber(index + 1)}`}</ThemedText>
              <ThemedText type="heading">{pick(step)}</ThemedText>
            </Surface>
          ))}
        </Grid>
      </Section>

      <Section title={t('whatItDoes')}>
        <Grid minItemWidth={300} maxColumns={2}>
          {planner.features.map((feature) => (
            <Surface key={feature.id}>
              <Row style={styles.featureRow}>
                <View style={[styles.iconTile, { backgroundColor: theme.primarySoft }]}>
                  <AppIcon icon={feature.icon} color={theme.primaryText} />
                </View>
                <View style={styles.featureCopy}>
                  <ThemedText type="heading">{pick(feature.title)}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {pick(feature.description)}
                  </ThemedText>
                </View>
              </Row>
            </Surface>
          ))}
        </Grid>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cta: {
    gap: Spacing.two,
  },
  primaryButton: {
    minHeight: 52,
    borderRadius: Radius.medium,
    backgroundColor: BrandPurple,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  primaryButtonRow: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  pressed: {
    opacity: 0.85,
  },
  featureRow: {
    gap: Spacing.three,
    alignItems: 'flex-start',
  },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: Radius.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureCopy: {
    flex: 1,
    gap: Spacing.half,
  },
});
