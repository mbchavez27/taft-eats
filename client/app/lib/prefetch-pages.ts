type Manifest = Readonly<{ routes: Readonly<Record<string, Readonly<{ module: string; clientLoaderModule?: string; clientActionModule?: string }>>> }>;

/**
 * Gets the code of every page while there is a connection. Without this, tapping a link after it drops makes the router
 * reload, which loses the page. They are small, and maps and long forms still wait until someone opens them.
 */
export function prefetchPages() {
  const { connection } = navigator as Navigator & { connection?: Readonly<{ saveData?: boolean }> };
  if (connection?.saveData) return;
  const manifest = (window as Window & { __reactRouterManifest?: Manifest }).__reactRouterManifest;
  for (const { module, clientLoaderModule, clientActionModule } of Object.values(manifest?.routes ?? {})) {
    for (const file of [module, clientLoaderModule, clientActionModule]) {
      // The router tries again when someone goes there.
      if (file) import(/* @vite-ignore */ file).catch(() => undefined);
    }
  }
}
