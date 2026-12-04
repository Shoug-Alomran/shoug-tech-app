import { useDeferredValue, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { CatalogCard } from '@/components/catalog-card';
import { ThemedText } from '@/components/themed-text';
import { AppIcon } from '@/components/ui/app-icon';
import { LinkCard, LinkGrid, Surface, Tag } from '@/components/ui/cards';
import { Grid, PageIntro, Row, Screen, Section } from '@/components/ui/layout';
import { Radius, Spacing } from '@/constants/theme';
import { searchCatalog, useCatalog } from '@/content/catalog';
import { academics, planner } from '@/content/site';
import { useDirection, useLocale } from '@/contexts/locale-context';
import { useTheme } from '@/hooks/use-theme';

export default function AcademicsScreen() {
  const theme = useTheme();
  const catalog = useCatalog();
  const { t, pick, formatNumber } = useLocale();
  const { textAlign } = useDirection();
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const results = searchCatalog(catalog, deferredQuery);
  const searching = deferredQuery.trim().length > 0;

  return (
    <Screen>
      <PageIntro label={pick(academics.label)} title={pick(academics.title)}>
        <ThemedText type="small" themeColor="textSecondary">
          {pick(academics.meta)}
        </ThemedText>
      </PageIntro>

      <View style={styles.search}>
        <Row style={[styles.searchField, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
          <AppIcon icon={['magnifyingglass', 'search']} color={theme.textSecondary} size={18} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('searchPlaceholder')}
            placeholderTextColor={theme.textSecondary}
            accessibilityLabel={t('searchLabel')}
            autoCorrect={false}
            autoCapitalize="none"
            clearButtonMode="while-editing"
            returnKeyType="search"
            style={[styles.searchInput, { color: theme.text, textAlign }]}
          />
        </Row>
        {searching ? (
          <Section title={t('results')}>
            {results.length > 0 ? (
              <Grid minItemWidth={300} maxColumns={2}>
                {results.map((node) => (
                  <CatalogCard key={node.path} node={node} showCourse />
                ))}
              </Grid>
            ) : (
              <ThemedText type="body" themeColor="textSecondary">
                {t('noResults')}
              </ThemedText>
            )}
          </Section>
        ) : null}
      </View>

      {!searching ? (
        <>
          <Section title={t('departments')}>
            <Grid minItemWidth={300} maxColumns={3}>
              {academics.departments.map((department) => {
                const node = catalog.byPath.get(`/academics/${department.slug}/`);
                return (
                  <LinkCard
                    key={department.id}
                    eyebrow={
                      node
                        ? `${formatNumber(node.children.length)} ${t('courses')} · ${formatNumber(node.itemCount)} ${t('items')}`
                        : undefined
                    }
                    title={pick(department.title)}
                    description={pick(department.topics)}
                    icon={department.icon}
                    destination={department.destination}
                  />
                );
              })}
            </Grid>
            <ThemedText type="caption" themeColor="textSecondary">
              {t('contentNote')}
            </ThemedText>
          </Section>

          <Surface tone="accent">
            <View style={styles.promo}>
              <Tag>{pick(planner.label)}</Tag>
              <ThemedText type="heading">{pick(planner.title)}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {pick(planner.body)}
              </ThemedText>
              <LinkCard
                title={t('openPlanner')}
                icon={['calendar', 'calendar_month']}
                destination={{ kind: 'route', href: '/planner' }}
                compact
              />
            </View>
          </Surface>

          <Section title={t('studyTools')}>
            <LinkGrid items={academics.tools} minItemWidth={300} maxColumns={2} compact />
          </Section>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: {
    gap: Spacing.four,
  },
  searchField: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: Radius.medium,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    gap: Spacing.two,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: Spacing.two,
  },
  promo: {
    gap: Spacing.two,
  },
});
