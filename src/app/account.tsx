import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { LinkCard, LinkGrid } from '@/components/ui/cards';
import { PageIntro, Screen, Section } from '@/components/ui/layout';
import { Spacing } from '@/constants/theme';
import { account } from '@/content/site';
import { useLocale } from '@/contexts/locale-context';
import { nativeSignOut } from '@/lib/native-sign-in';
import { openSitePage } from '@/lib/navigation';
import { useSiteSession } from '@/lib/site-session';

/**
 * Account hub: the website's signed-in features (calendar, progress, transcript, plan, bookmarks,
 * community). Each opens inside the app and uses the same shoug-tech.com account.
 */
export default function AccountScreen() {
  const { t } = useLocale();
  const session = useSiteSession();
  const user = session.status === 'signedIn' ? session.user : null;
  const links = user ? [account.profile(user.uid), ...account.links] : account.links;

  return (
    <Screen backTo="/">
      <PageIntro label={t('account')} title={user ? user.name || user.email : t('accountTitle')}>
        <ThemedText type="small" themeColor="textSecondary">
          {user ? user.email : t('accountIntro')}
        </ThemedText>
      </PageIntro>

      {!user ? (
        <LinkCard
          title={t('signIn')}
          description={t('signInHint')}
          icon={['person.crop.circle.badge.plus', 'person_add']}
          destination={{ kind: 'web', url: account.signInUrl }}
          onPress={() => openSitePage(account.signInUrl, 'signIn')}
        />
      ) : null}

      <Section title={t('yourAccount')}>
        <LinkGrid items={links} minItemWidth={300} maxColumns={2} />
      </Section>

      <View style={styles.footer}>
        {user ? (
          <LinkCard
            title={t('signOut')}
            icon={['rectangle.portrait.and.arrow.right', 'logout']}
            destination={{ kind: 'web', url: account.signInUrl }}
            onPress={() => {
              nativeSignOut();
              openSitePage(account.signInUrl, 'signOut');
            }}
            compact
          />
        ) : null}
        <ThemedText type="caption" themeColor="textSecondary">
          {t('accountNote')}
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
