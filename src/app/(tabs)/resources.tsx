import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { LinkCard, Tag } from '@/components/ui/cards';
import { Grid, PageIntro, Screen, Section } from '@/components/ui/layout';
import { Spacing } from '@/constants/theme';
import { resources } from '@/content/site';
import { useLocale } from '@/contexts/locale-context';

export default function ResourcesScreen() {
  const { t, pick } = useLocale();

  return (
    <Screen>
      <PageIntro label={pick(resources.label)} title={pick(resources.title)}>
        <ThemedText type="small" themeColor="textSecondary">
          {pick(resources.meta)}
        </ThemedText>
      </PageIntro>

      <Section title={t('sections')}>
        <Grid minItemWidth={240} maxColumns={4}>
          {resources.sections.map((section) => (
            <LinkCard
              key={section.id}
              title={pick(section.title)}
              icon={section.icon}
              destination={section.destination}
              compact
              footer={
                section.restricted ? (
                  <View style={styles.restricted}>
                    <Tag tone="cyber">{t('restricted')}</Tag>
                  </View>
                ) : undefined
              }
            />
          ))}
        </Grid>
        <ThemedText type="caption" themeColor="textSecondary">
          {pick(resources.restrictedNote)}
        </ThemedText>
      </Section>

      <LinkCard
        title={t('openAllResources')}
        icon={['books.vertical', 'library_books']}
        destination={{ kind: 'web', url: resources.url }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  restricted: {
    marginTop: Spacing.one,
  },
});
