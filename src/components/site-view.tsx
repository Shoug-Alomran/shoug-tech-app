import { useEffect, useImperativeHandle, useRef, useState, type ComponentRef, type Ref } from 'react';
import { ActivityIndicator, Alert, BackHandler, Linking, Pressable, StyleSheet, View } from 'react-native';
import WebView, { type WebViewMessageEvent } from 'react-native-webview';
import type { ShouldStartLoadRequest } from 'react-native-webview/lib/WebViewTypes';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useLocale } from '@/contexts/locale-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { availableNativeProviders, nativeSignIn, type NativeProvider } from '@/lib/native-sign-in';
import { openExternalPage } from '@/lib/navigation';
import { isAllowedInSiteView, isSiteUrl, setSiteSession, type SiteUser } from '@/lib/site-session';

export type SiteViewHandle = { goBack: () => void; reload: () => void };
export type SiteViewState = { title: string; canGoBack: boolean };
export type SiteAction = 'signIn' | 'signOut';

/**
 * Runs before each page's own scripts: hands the app's theme and language to the site's existing
 * settings, and hides the site's header and footer (the app supplies navigation).
 */
function beforeLoadScript(theme: 'light' | 'dark', lang: 'en' | 'ar') {
  return `(function () {
  try { localStorage.setItem('shoug-theme', ${JSON.stringify(theme)}); localStorage.setItem('shoug-lang', ${JSON.stringify(lang)}); } catch (e) {}
  var style = document.createElement('style');
  style.textContent = '.shoug-site-header,.shoug-site-footer{display:none!important}body{padding-top:0!important}';
  document.documentElement.appendChild(style);
  document.documentElement.classList.add('shoug-in-app');
})(); true;`;
}

const APPLE_LOGO =
  '<svg viewBox="0 0 814 1000" aria-hidden="true"><path fill="currentColor" d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76.5 0-103.7 40.8-165.9 40.8s-105.6-57-155.5-127C46.7 790.7 0 663 0 541.8c0-194.4 126.4-297.5 250.8-297.5 66.1 0 121.2 43.4 162.7 43.4 39.5 0 101.1-46 176.3-46 28.5 0 130.9 2.6 198.3 99.2zm-234-181.5c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z"/></svg>';

/**
 * Runs after each page loads. It reports the Firebase sign-in state to the app and adapts the
 * site's sign-in box: Google and Apple buttons hand off to native sign-in (Google blocks its page
 * inside embedded views), options the app can't offer are hidden, and the app's token is then
 * passed to the site's own Firebase Auth. Also performs a requested sign-in or sign-out.
 */
function bridgeScript(action: SiteAction | undefined, providers: NativeProvider[], lang: 'en' | 'ar') {
  const appleLabel = lang === 'ar' ? 'المتابعة باستخدام Apple' : 'Continue with Apple';
  const hidden = ['#auth-github', '#auth-remember-row', ...(providers.includes('google') ? [] : ['#auth-google'])];
  const css =
    `${hidden.join(',')}{display:none!important}` +
    '#auth-apple{display:flex!important;align-items:center;justify-content:center;gap:10px;background:#fff!important;color:#000!important;border-color:#fff!important}' +
    'body.shoug-light-mode #auth-apple{background:#000!important;color:#fff!important;border-color:#000!important}' +
    '#auth-apple svg{width:15px;height:18px;flex:none}';
  return `(function () {
  if (window.__shougAppBridge) return;
  window.__shougAppBridge = true;
  var providers = ${JSON.stringify(providers)};
  function post(message) { window.ReactNativeWebView.postMessage(JSON.stringify(message)); }
  var style = document.createElement('style');
  style.textContent = ${JSON.stringify(css)};
  document.documentElement.appendChild(style);

  function addAppleButton() {
    if (providers.indexOf('apple') < 0 || document.getElementById('auth-apple')) return;
    var google = document.getElementById('auth-google');
    if (!google) return;
    var button = document.createElement('button');
    button.type = 'button';
    button.id = 'auth-apple';
    button.className = google.className;
    button.innerHTML = ${JSON.stringify(APPLE_LOGO)} + '<span>' + ${JSON.stringify(appleLabel)} + '</span>';
    google.parentNode.insertBefore(button, google);
  }
  new MutationObserver(addAppleButton).observe(document.documentElement, { childList: true, subtree: true });
  addAppleButton();

  document.addEventListener('click', function (event) {
    var button = event.target && event.target.closest && event.target.closest('#auth-google, #auth-github, #auth-apple');
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    post({ type: 'provider', provider: button.id.replace('auth-', '') });
  }, true);

  function keepSignedIn() {
    try {
      localStorage.setItem('shoug-remember-device', '1');
      localStorage.setItem('shoug-last-active', String(Date.now()));
      localStorage.setItem('shoug-session-rule', '1');
    } catch (e) {}
  }

  // Called by the app with a native Google or Apple token.
  window.__shougAppSignIn = function (credential) {
    keepSignedIn();
    var auth = firebase.auth();
    var firebaseCredential = credential.provider === 'google'
      ? firebase.auth.GoogleAuthProvider.credential(credential.idToken)
      : new firebase.auth.OAuthProvider('apple.com').credential({ idToken: credential.idToken, rawNonce: credential.rawNonce });
    var signIn = auth.currentUser ? auth.currentUser.linkWithCredential(firebaseCredential) : auth.signInWithCredential(firebaseCredential);
    signIn
      .then(function (result) {
        var user = result && result.user;
        if (user && credential.displayName && !user.displayName) return user.updateProfile({ displayName: credential.displayName });
      })
      .then(function () {
        var close = document.getElementById('auth-close-btn');
        if (close && close.offsetParent) close.click();
      })
      .catch(function (error) { post({ type: 'signInError', code: (error && error.code) || '' }); });
  };

  var action = ${JSON.stringify(action ?? null)};
  var tries = 0;
  (function waitForFirebase() {
    var ready = window.firebase && firebase.apps && firebase.apps.length && firebase.auth;
    if (!ready) {
      if (tries++ < 60) setTimeout(waitForFirebase, 500);
      else post({ type: 'auth', user: null, unknown: true });
      return;
    }
    var first = true;
    firebase.auth().onAuthStateChanged(function (user) {
      // Apps stay signed in, like any other app (the website signs out idle browser sessions).
      if (user) keepSignedIn();
      post({ type: 'auth', user: user ? { uid: user.uid, name: user.displayName || '', email: user.email || '' } : null });
      if (!first) return;
      first = false;
      if (action === 'signOut' && user) firebase.auth().signOut();
      if (action === 'signIn' && !user && window.__shougOpenAuthModal) window.__shougOpenAuthModal();
    });
  })();
})(); true;`;
}

type BridgeMessage =
  | { type: 'auth'; user: SiteUser | null; unknown?: boolean }
  | { type: 'provider'; provider: 'google' | 'github' | 'apple' }
  | { type: 'signInError'; code: string };

function parseMessage(data: string): BridgeMessage | null {
  try {
    const message = JSON.parse(data);
    return message && typeof message.type === 'string' ? (message as BridgeMessage) : null;
  } catch {
    return null;
  }
}

/** A shoug-tech.com page shown inside the app, sharing one persistent website sign-in. */
export function SiteView({
  url,
  action,
  ref,
  onStateChange,
}: {
  url: string;
  action?: SiteAction;
  ref?: Ref<SiteViewHandle>;
  onStateChange?: (state: SiteViewState) => void;
}) {
  const webView = useRef<ComponentRef<typeof WebView>>(null);
  const canGoBack = useRef(false);
  const theme = useTheme();
  const scheme = useColorScheme();
  const { language, t } = useLocale();
  const [failed, setFailed] = useState(false);
  const [providers, setProviders] = useState<NativeProvider[] | null>(null);

  useEffect(() => {
    availableNativeProviders().then(setProviders, () => setProviders([]));
  }, []);

  useImperativeHandle(ref, () => ({
    goBack: () => webView.current?.goBack(),
    reload: () => {
      setFailed(false);
      webView.current?.reload();
    },
  }));

  // Android back button steps back through website pages before leaving the screen.
  useEffect(() => {
    if (process.env.EXPO_OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!canGoBack.current) return false;
      webView.current?.goBack();
      return true;
    });
    return () => subscription.remove();
  }, []);

  const onShouldStartLoad = (request: ShouldStartLoadRequest) => {
    // Embedded frames (videos, slide viewers) load inside the page as they do on the website.
    if (request.isTopFrame === false) return true;
    if (isAllowedInSiteView(request.url)) return true;
    if (/^(mailto|tel|sms):/i.test(request.url)) {
      Linking.openURL(request.url).catch(() => {});
    } else if (/^https?:/i.test(request.url)) {
      openExternalPage(request.url);
    }
    return false;
  };

  const onMessage = (event: WebViewMessageEvent) => {
    if (!isSiteUrl(event.nativeEvent.url)) return;
    const message = parseMessage(event.nativeEvent.data);
    if (message?.type === 'auth') {
      if (message.user) setSiteSession({ status: 'signedIn', user: message.user });
      else if (!message.unknown) setSiteSession({ status: 'signedOut' });
    } else if (message?.type === 'provider') {
      const provider = message.provider;
      if (provider === 'github' || !providers?.includes(provider)) {
        Alert.alert(t('providerTitle'), t('providerBody'));
        return;
      }
      nativeSignIn(provider)
        .then((credential) => {
          if (!credential) return; // cancelled
          webView.current?.injectJavaScript(
            `window.__shougAppSignIn && window.__shougAppSignIn(${JSON.stringify(credential)}); true;`,
          );
        })
        .catch(() => Alert.alert(t('signInFailed')));
    } else if (message?.type === 'signInError') {
      Alert.alert(message.code === 'auth/account-exists-with-different-credential' ? t('accountExists') : t('signInFailed'));
    }
  };

  if (failed) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ThemedText type="body" themeColor="textSecondary" align="center">
          {t('loadFailed')}
        </ThemedText>
        <Pressable
          accessibilityRole="button"
          onPress={() => setFailed(false)}
          style={({ pressed }) => [styles.retry, { backgroundColor: theme.primary }, pressed && { opacity: 0.7 }]}>
          <ThemedText type="heading" themeColor="onPrimary" align="center">
            {t('tryAgain')}
          </ThemedText>
        </Pressable>
      </View>
    );
  }

  // The sign-in options shape the page script, so wait for them (resolves almost immediately).
  if (!providers) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator color={theme.primaryText} />
      </View>
    );
  }

  return (
    <WebView
      ref={webView}
      source={{ uri: url }}
      style={{ flex: 1, backgroundColor: theme.background }}
      containerStyle={{ backgroundColor: theme.background }}
      injectedJavaScriptBeforeContentLoaded={beforeLoadScript(scheme === 'dark' ? 'dark' : 'light', language)}
      injectedJavaScript={bridgeScript(action, providers, language)}
      onMessage={onMessage}
      onShouldStartLoadWithRequest={onShouldStartLoad}
      onNavigationStateChange={(state) => {
        canGoBack.current = state.canGoBack;
        onStateChange?.({ title: state.title ?? '', canGoBack: state.canGoBack });
      }}
      onError={() => setFailed(true)}
      startInLoadingState
      renderLoading={() => (
        <View style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: theme.background }]}>
          <ActivityIndicator color={theme.primaryText} />
        </View>
      )}
      applicationNameForUserAgent="ShougTechApp/1.0"
      sharedCookiesEnabled
      allowsBackForwardNavigationGestures
      pullToRefreshEnabled
      allowsInlineMediaPlayback
      allowsFullscreenVideo
      setSupportMultipleWindows={false}
      webviewDebuggingEnabled={__DEV__}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    padding: Spacing.four,
  },
  retry: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    borderRadius: Radius.medium,
  },
});
