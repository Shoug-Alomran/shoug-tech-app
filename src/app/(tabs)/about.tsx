import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { LinkCard, LinkGrid, Surface } from '@/components/ui/cards';
import { Grid, PageIntro, Row, Screen, Section, SectionLabel } from '@/components/ui/layout';
import { Spacing } from '@/constants/theme';
import { about } from '@/content/site';
import { useLocale } from '@/contexts/locale-context';

export default function AboutScreen() {
  const { t, pick, formatNumber } = useLocale();

  return (
    <Screen>
      <PageIntro label={pick(about.label)} title={pick(about.name)}>
        <ThemedText type="body">{pick(about.statement)}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {pick(about.readout)}
        </ThemedText>
      </PageIntro>

      <Section title={t('roles')}>
        <Grid minItemWidth={300} maxColumns={2}>
          {about.roles.map((role) => (
            <Surface key={role.id}>
              <ThemedText type="label">{pick(role.title)}</ThemedText>
              <ThemedText type="heading">{pick(role.org)}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {pick(role.detail)}
              </ThemedText>
            </Surface>
          ))}
        </Grid>
      </Section>

      <Section title={t('ethicsProtocol')}>
        <Surface>
          <View style={styles.list} accessibilityRole="list">
            {about.ethics.map((rule, index) => (
              <Row key={rule.en} style={styles.rule}>
                <ThemedText type="label" themeColor="cyber" style={styles.ruleNumber}>
                  {`${formatNumber(0)}${formatNumber(index + 1)}`}
                </ThemedText>
                <ThemedText type="body" style={styles.ruleText}>
                  {pick(rule)}
                </ThemedText>
              </Row>
            ))}
          </View>
        </Surface>
      </Section>

      <Section title={t('work')}>
        <LinkGrid items={about.audiences} minItemWidth={300} maxColumns={3} />
      </Section>

      <Section title={t('workshops')}>
        <Grid minItemWidth={300} maxColumns={2}>
          {about.workshops.map((workshop) => (
            <LinkCard
              key={workshop.id}
              eyebrow={workshop.description ? pick(workshop.description) : undefined}
              title={pick(workshop.title)}
              icon={workshop.icon}
              destination={workshop.destination}
            />
          ))}
        </Grid>
      </Section>

      <View style={styles.footerGroup}>
        <SectionLabel>{t('connect')}</SectionLabel>
        <LinkGrid items={about.connect} minItemWidth={220} maxColumns={3} compact />
      </View>

      <View style={styles.footerGroup}>
        <SectionLabel>{t('policies')}</SectionLabel>
        <LinkGrid items={about.policies} minItemWidth={300} maxColumns={2} compact />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.three,
  },
  rule: {
    gap: Spacing.three,
    alignItems: 'flex-start',
  },
  ruleNumber: {
    minWidth: 24,
  },
  ruleText: {
    flex: 1,
  },
  footerGroup: {
    gap: Spacing.two,
  },
});
