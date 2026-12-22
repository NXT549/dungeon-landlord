/**
 * Asks the browser to keep a copy of the game, so it opens without a connection. The copy is looked after by
 * tools/web/sw.js, which only the web build has, along with the manifest: no manifest, no copy. That leaves
 * out `npm run dev` and the Windows program.
 */
export function keepOffline(): void {
  if (!('serviceWorker' in navigator) || !document.querySelector('link[rel="manifest"]')) return;
  const register = (): void => {
    // Refused in some private windows and frames. The game plays just the same online.
    navigator.serviceWorker.register('sw.js').catch(() => undefined);
  };
  // After everything else, so it never holds up the title screen.
  if (document.readyState === 'complete') register();
  else addEventListener('load', register, { once: true });
}
