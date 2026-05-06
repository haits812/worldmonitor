const VALID_VARIANTS = ['tech', 'full', 'finance', 'japan'] as const;

export const SITE_VARIANT: string = (() => {
  if (typeof window !== 'undefined') {
    // URL param takes highest priority (used by Electron webview)
    try {
      const fromUrl = new URL(window.location.href).searchParams.get('variant');
      if (fromUrl && (VALID_VARIANTS as readonly string[]).includes(fromUrl)) return fromUrl;
    } catch { /* ignore */ }
    const stored = localStorage.getItem('worldmonitor-variant');
    if (stored && (VALID_VARIANTS as readonly string[]).includes(stored)) return stored;
  }
  return import.meta.env.VITE_VARIANT || 'full';
})();

// Expose resolved variant for embedded context verification (DeckPilot)
if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).__WM_SITE_VARIANT = SITE_VARIANT;
}
