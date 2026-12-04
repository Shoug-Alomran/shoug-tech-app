import type { Ref } from 'react';

import type { SiteAction, SiteViewHandle, SiteViewState } from './site-view';

export type { SiteAction, SiteViewHandle, SiteViewState };

/**
 * Web build: links to the website open in a new browser tab (see openDestination), so this route
 * is only reached by typing its URL. Show the page in a frame as a fallback.
 */
export function SiteView({ url }: { url: string; action?: SiteAction; ref?: Ref<SiteViewHandle>; onStateChange?: (state: SiteViewState) => void }) {
  return <iframe src={url} title={url} style={{ flex: 1, width: '100%', height: '100%', border: 0 }} />;
}
