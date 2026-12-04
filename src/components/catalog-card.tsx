import { LinkCard } from '@/components/ui/cards';
import { routeFor, type CatalogNode } from '@/content/catalog';
import { useLocale } from '@/contexts/locale-context';

/**
 * Card for a catalog node: departments, courses and folders open the next in-app level;
 * items (a slide deck, a mind map, a video, an exam) open on the website.
 */
export function CatalogCard({ node, showCourse = false }: { node: CatalogNode; showCourse?: boolean }) {
  const { t, pick, formatNumber } = useLocale();
  const isItem = node.kind === 'item';
  const courseCode = node.course ? node.course.path.split('/').filter(Boolean)[2]?.toUpperCase() : undefined;

  const eyebrow = showCourse
    ? [courseCode, node.parent && node.parent.kind !== 'course' && node.kind !== 'course' ? pick(node.parent.title) : undefined]
        .filter(Boolean)
        .join(' · ')
    : node.kind === 'course'
      ? courseCode
      : node.order !== undefined && isItem && !new RegExp(`\b${node.order}\b`).test(node.title.en)
        ? formatNumber(node.order).padStart(2, formatNumber(0))
        : undefined;

  const description = isItem
    ? undefined
    : node.kind === 'department' || node.kind === 'course' || node.itemCount > 0
      ? `${formatNumber(node.itemCount)} ${t('items')}`
      : undefined;

  return (
    <LinkCard
      eyebrow={eyebrow || undefined}
      title={pick(node.title)}
      description={description}
      icon={node.icon}
      destination={isItem && node.url ? { kind: 'web', url: node.url } : { kind: 'route', href: routeFor(node) }}
      compact={isItem}
    />
  );
}
