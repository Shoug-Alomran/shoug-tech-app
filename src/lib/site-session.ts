import { useSyncExternalStore } from 'react';

import { SITE_URL } from '@/content/site';

/** Signed-in website account, as reported by the embedded shoug-tech.com pages. */
export type SiteUser = { uid: string; name: string; email: string };

/** `unknown` until a website page has loaded and reported its Firebase auth state. */
export type SiteSession = { status: 'unknown' } | { status: 'signedOut' } | { status: 'signedIn'; user: SiteUser };

let session: SiteSession = { status: 'unknown' };
const listeners = new Set<() => void>();

export function setSiteSession(next: SiteSession) {
  if (JSON.stringify(next) === JSON.stringify(session)) return;
  session = next;
  listeners.forEach((listener) => listener());
}

export function useSiteSession() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => session,
    () => session,
  );
}

const SITE_HOSTS = new Set(['shoug-tech.com', 'www.shoug-tech.com']);

/** True for pages of the website itself, which the app shows in its own web screen. */
export function isSiteUrl(url: string) {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === 'https:' && SITE_HOSTS.has(hostname);
  } catch {
    return false;
  }
}

/** Hosts the sign-in flow and page assets need while a site page is open (top-level navigations). */
const AUXILIARY_HOSTS = new Set(['shoug-tech.firebaseapp.com']);

export function isAllowedInSiteView(url: string) {
  if (url.startsWith('about:') || url.startsWith('data:') || url.startsWith('blob:')) return true;
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === 'https:' && (SITE_HOSTS.has(hostname) || AUXILIARY_HOSTS.has(hostname));
  } catch {
    return false;
  }
}

/** Absolute website URL for a site path such as `/account/calendar/`. */
export function siteUrl(path: string) {
  return new URL(path, SITE_URL).toString();
}
