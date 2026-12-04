import { router } from 'expo-router';
import { openBrowserAsync, WebBrowserPresentationStyle } from 'expo-web-browser';

import type { Destination } from '@/content/site';
import { isSiteUrl } from '@/lib/site-session';

/** Open a website page inside the app's own web screen (stays in the app, keeps the sign-in). */
export function openSitePage(url: string, action?: 'signIn' | 'signOut') {
  router.push({ pathname: '/web', params: { url, ...(action ? { [action]: '1' } : null) } });
}

/** Show a page from another website in the in-app browser sheet (never leaves the app). */
export async function openExternalPage(url: string) {
  if (process.env.EXPO_OS === 'web') {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }
  await openBrowserAsync(url, { presentationStyle: WebBrowserPresentationStyle.AUTOMATIC });
}

/**
 * Open an in-app route or a web page. On iOS and Android, shoug-tech.com pages open in the
 * app's web screen and other sites in the in-app browser; the web build opens a new tab.
 */
export async function openDestination(destination: Destination) {
  if (destination.kind === 'route') {
    router.navigate(destination.href);
    return;
  }
  if (process.env.EXPO_OS !== 'web' && isSiteUrl(destination.url)) {
    openSitePage(destination.url);
    return;
  }
  await openExternalPage(destination.url);
}
