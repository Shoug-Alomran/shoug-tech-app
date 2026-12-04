import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { CatalogCard } from '@/components/catalog-card';
import { LinkCard } from '@/components/ui/cards';
import { Grid, PageIntro, Screen, Section } from '@/components/ui/layout';
import { Spacing } from '@/constants/theme';
import { nodeForSegments, useCatalog } from '@/content/catalog';
import { useLocale } from '@/contexts/locale-context';

/** Browses any department, course or folder of the course catalog. */
export default function CatalogScreen() {
  const { path } = useLocalSearchParams<{ path: string[] }>();
  const catalog = useCatalog();
  const { t, pick, formatNumber } = useLocale();
  const segments = Array.isArray(path) ? path : [path].filter(Boolean);
  const node = nodeForSegments(catalog, segments);
  const parentRoute = segments.length > 1 ? (`/academics/${segments.slice(0, -1).join('/')}` as const) : '/academics';

  if (!node) {
    return (
      <Screen backTo={parentRoute}>
        <ThemedText type="body" themeColor="textSecondary">
          {t('notFound')}
        </ThemedText>
      </Screen>
    );
  }

  const label = node.kind === 'department' ? pick({ en: 'Department', ar: 'القسم' }) : segments[1].toUpperCase();
  const count =
    node.kind === 'department'
      ? `${formatNumber(node.children.length)} ${t('courses')} · ${formatNumber(node.itemCount)} ${t('items')}`
      : `${formatNumber(node.itemCount)} ${t('items')}`;

  // Folders first, then individual pages, so categories read like a table of contents.
  const folders = node.children.filter((child) => child.kind !== 'item');
  const items = node.children.filter((child) => child.kind === 'item');

  return (
    <Screen backTo={parentRoute}>
      <PageIntro label={label} title={pick(node.title)}>
        <ThemedText type="small" themeColor="textSecondary">
          {count}
        </ThemedText>
      </PageIntro>

      {folders.length > 0 ? (
        <Section>
          <Grid minItemWidth={300} maxColumns={3}>
            {folders.map((child) => (
              <CatalogCard key={child.path} node={child} />
            ))}
          </Grid>
        </Section>
      ) : null}

      {items.length > 0 ? (
        <Section>
          <Grid minItemWidth={300} maxColumns={2}>
            {items.map((child) => (
              <CatalogCard key={child.path} node={child} />
            ))}
          </Grid>
        </Section>
      ) : null}

      <View style={styles.footer}>
        {node.url ? (
          <LinkCard
            title={t('openOnWebsite')}
            icon={['globe', 'language']}
            destination={{ kind: 'web', url: node.url }}
            compact
          />
        ) : null}
        <ThemedText type="caption" themeColor="textSecondary">
          {t('contentNote')}
        </ThemedText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: {
    gap: Spacing.two,
  },
});
