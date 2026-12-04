import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SiteView, type SiteViewHandle, type SiteViewState } from '@/components/site-view';
import { ThemedText } from '@/components/themed-text';
import { IconButton } from '@/components/ui/icon-button';
import { Row } from '@/components/ui/layout';
import { Spacing } from '@/constants/theme';
import { useLocale } from '@/contexts/locale-context';
import { useTheme } from '@/hooks/use-theme';
import { isSiteUrl } from '@/lib/site-session';

/** "Calendar | SHOUG.TECH, Shoug's Digital Garden" → "Calendar"; "CYS401 // Fundamentals…" stays. */
function pageTitle(title: string) {
  return title.split(' | ')[0].trim();
}

function leaveScreen() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/** Shows a shoug-tech.com page inside the app with an app toolbar (back, title, reload, close). */
export default function WebScreen() {
  const { url, signOut, signIn } = useLocalSearchParams<{ url: string; signOut?: string; signIn?: string }>();
  const theme = useTheme();
  const { t, isRTL } = useLocale();
  const view = useRef<SiteViewHandle>(null);
  const [state, setState] = useState<SiteViewState>({ title: '', canGoBack: false });
  const valid = typeof url === 'string' && isSiteUrl(url);

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={[styles.flex, { backgroundColor: theme.background }]}>
      <Row style={[styles.bar, { borderBottomColor: theme.border }]}>
        <IconButton
          icon={isRTL ? ['chevron.right', 'chevron_right'] : ['chevron.left', 'chevron_left']}
          label={t('back')}
          onPress={() => (state.canGoBack ? view.current?.goBack() : leaveScreen())}
        />
        <ThemedText type="heading" numberOfLines={1} style={styles.title}>
          {pageTitle(state.title)}
        </ThemedText>
        <IconButton icon={['arrow.clockwise', 'refresh']} label={t('reload')} onPress={() => view.current?.reload()} />
        <IconButton icon={['xmark', 'close']} label={t('close')} onPress={leaveScreen} />
      </Row>
      {valid ? (
        <SiteView
          ref={view}
          url={url}
          action={signOut ? 'signOut' : signIn ? 'signIn' : undefined}
          onStateChange={setState}
        />
      ) : (
        <View style={styles.missing}>
          <ThemedText type="body" themeColor="textSecondary" align="center">
            {t('notFound')}
          </ThemedText>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  bar: {
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingBottom: Spacing.one,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    flex: 1,
    paddingHorizontal: Spacing.one,
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
});
