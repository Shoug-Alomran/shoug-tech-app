import { View, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { LinkCard, LinkGrid, StatGrid } from '@/components/ui/cards';
import { PageIntro, Screen, Section, SectionLabel } from '@/components/ui/layout';
import { Spacing } from '@/constants/theme';
import { home } from '@/content/site';
import { useLocale } from '@/contexts/locale-context';

export default function HomeScreen() {
  const { t, pick } = useLocale();

  return (
    <Screen>
      <PageIntro label={pick(home.label)} title={pick(home.tagline)}>
        <ThemedText type="body" themeColor="textSecondary">
          {pick(home.disciplines)}
        </ThemedText>
      </PageIntro>

      <View style={styles.audience}>
        <SectionLabel>{t('forPsuStudents')}</SectionLabel>
        <LinkGrid items={home.forStudents} minItemWidth={300} maxColumns={2} compact />
      </View>

      <View style={styles.audience}>
        <SectionLabel tone="cyber">{t('forEmployers')}</SectionLabel>
        <LinkGrid items={home.forEmployers} minItemWidth={300} maxColumns={2} compact />
      </View>

      <Section title={t('byTheNumbers')}>
        <StatGrid stats={home.stats} />
      </Section>

      <Section title={t('featuredWork')}>
        <View style={styles.list}>
          {home.featuredWork.map((item) => (
            <LinkCard
              key={item.id}
              eyebrow={item.description ? pick(item.description) : undefined}
              title={pick(item.title)}
              icon={item.icon}
              destination={item.destination}
            />
          ))}
          <LinkCard
            title={t('viewAllProjects')}
            icon={['square.grid.2x2', 'grid_view']}
            destination={home.allProjects}
            compact
          />
        </View>
      </Section>

      <Section title={t('exploreHeadquarters')}>
        <LinkGrid items={home.explore} minItemWidth={300} maxColumns={3} />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  audience: {
    gap: Spacing.two,
  },
  list: {
    gap: Spacing.two,
  },
});
