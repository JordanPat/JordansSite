/**
 * Google Analytics 4 (gtag.js).
 *
 * Replaces the previous Firebase-Analytics wiring in App.tsx. That path
 * initialised a whole Firebase app just to get analytics, and pointed at
 * project `reactjs-portfolio-63b55` even though this site deploys to
 * project `jordanportfoliosite` — so hits were landing in the old
 * portfolio property. Talking to gtag directly removes the indirection and
 * makes the destination an explicit, per-environment setting.
 *
 * The committed default is the previously-used ID, so behaviour is
 * unchanged until REACT_APP_GA_ID is set. Point it at a stream on
 * `jordanportfoliosite` when you create one.
 *
 * Route changes are NOT tracked manually. GA4's "Enhanced measurement"
 * collects page_view on history events by default, which already covers
 * react-router navigation — sending our own would double-count.
 */
const MEASUREMENT_ID = process.env.REACT_APP_GA_ID ?? 'G-W501E0HH51';

declare global {
  interface Window {
    dataLayer: IArguments[];
    gtag: (...args: unknown[]) => void;
  }
}

let initialized = false;

export function initAnalytics(): void {
  if (!MEASUREMENT_ID) return;
  // Never report localhost traffic into the real property.
  if (process.env.NODE_ENV !== 'production') return;
  // StrictMode double-invokes effects; only ever inject the tag once.
  if (initialized) return;
  initialized = true;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  // Must push the raw `arguments` object, not a rest array — gtag.js reads
  // queued entries as Arguments objects. Mirrors Google's snippet verbatim.
  function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag as (...args: unknown[]) => void;

  window.gtag('js', new Date());
  window.gtag('config', MEASUREMENT_ID);
}
