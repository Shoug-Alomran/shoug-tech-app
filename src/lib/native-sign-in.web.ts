// Web build: sign-in happens on shoug-tech.com itself, which opens in a new tab.
export type NativeProvider = 'google' | 'apple';
export type NativeCredential =
  | { provider: 'google'; idToken: string }
  | { provider: 'apple'; idToken: string; rawNonce: string; displayName: string };

export async function availableNativeProviders(): Promise<NativeProvider[]> {
  return [];
}

export async function nativeSignIn(_provider: NativeProvider): Promise<NativeCredential | null> {
  return null;
}

export async function nativeSignOut() {}
