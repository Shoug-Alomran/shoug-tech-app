import * as AppleAuthentication from 'expo-apple-authentication';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { CryptoDigestAlgorithm, digestStringAsync, randomUUID } from 'expo-crypto';
import { TurboModuleRegistry } from 'react-native';

/**
 * Native Google and Apple sign-in. The tokens they return are handed to the website's own
 * Firebase Auth inside the app's web screen, so the account is the same one used on
 * shoug-tech.com. Google blocks its sign-in page inside embedded web views, hence native.
 */

/** OAuth client of the iOS app registered in the `shoug-tech` Firebase project (GoogleService-Info.plist). */
const GOOGLE_IOS_CLIENT_ID = '621041999813-u6brujul6c6o70m9ebddco47uukvftib.apps.googleusercontent.com';

export type NativeProvider = 'google' | 'apple';
export type NativeCredential =
  | { provider: 'google'; idToken: string }
  | { provider: 'apple'; idToken: string; rawNonce: string; displayName: string };

let googleConfigured = false;

/**
 * Google sign-in is native code that Expo Go does not include (it needs a development build).
 * Load it only when its native module is present, so the rest of the app runs in Expo Go.
 */
function hasGoogleNative() {
  return process.env.EXPO_OS === 'ios' && TurboModuleRegistry.get('RNGoogleSignin') != null;
}

async function loadGoogle() {
  const module = await import('@react-native-google-signin/google-signin');
  if (!googleConfigured) {
    module.GoogleSignin.configure({ iosClientId: GOOGLE_IOS_CLIENT_ID });
    googleConfigured = true;
  }
  return module;
}

/** Providers this device can use natively. Android needs its own Firebase app before Google works there. */
export async function availableNativeProviders(): Promise<NativeProvider[]> {
  if (process.env.EXPO_OS !== 'ios') return [];
  // In Expo Go, Apple and Google issue tokens to Expo Go rather than this app, so Firebase rejects them.
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) return [];
  const apple = await AppleAuthentication.isAvailableAsync().catch(() => false);
  return [...(apple ? (['apple'] as const) : []), ...(hasGoogleNative() ? (['google'] as const) : [])];
}

/** Runs the native sign-in sheet. Resolves `null` when the person cancels. */
export async function nativeSignIn(provider: NativeProvider): Promise<NativeCredential | null> {
  if (provider === 'google') {
    if (!hasGoogleNative()) return null;
    const { GoogleSignin, isSuccessResponse } = await loadGoogle();
    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) return null;
    if (!response.data.idToken) throw new Error('Google did not return an ID token.');
    return { provider: 'google', idToken: response.data.idToken };
  }

  // Apple: Firebase checks the token's nonce against the SHA-256 of the raw nonce we pass along.
  const rawNonce = randomUUID();
  try {
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
      nonce: await digestStringAsync(CryptoDigestAlgorithm.SHA256, rawNonce),
    });
    if (!credential.identityToken) throw new Error('Apple did not return an identity token.');
    // Apple shares the name only on the first sign-in.
    const displayName = [credential.fullName?.givenName, credential.fullName?.familyName].filter(Boolean).join(' ');
    return { provider: 'apple', idToken: credential.identityToken, rawNonce, displayName };
  } catch (error) {
    if ((error as { code?: string }).code === 'ERR_REQUEST_CANCELED') return null;
    throw error;
  }
}

/** Forget the Google account choice so the next Google sign-in offers the account picker again. */
export async function nativeSignOut() {
  if (!googleConfigured) return;
  const { GoogleSignin } = await loadGoogle();
  await GoogleSignin.signOut().catch(() => null);
}
