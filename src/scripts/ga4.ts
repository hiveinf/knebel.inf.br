import { campaignFields } from '../lib/campaigns';

declare global {
  interface Window {
    dataLayer: IArguments[];
    gtag: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean;
  }
}

export function createAnalytics(measurementId: string, canonical: URL, page: string) {
  let started = false;
  let enabled = false;
  const disabledKey = `ga-disable-${measurementId}` as const;

  function gtag(..._args: unknown[]) {
    window.dataLayer.push(arguments);
  }

  function track(name: string, params: Record<string, string> = {}) {
    if (!enabled) return false;
    gtag('event', name, {
      send_to: measurementId,
      site_language: document.documentElement.lang,
      content_group: page,
      ...params,
    });
    return true;
  }

  function referrerOrigin() {
    if (!document.referrer) return '';
    try {
      const { origin } = new URL(document.referrer);
      return origin === 'null' ? '' : origin;
    } catch {
      return '';
    }
  }

  function enable() {
    if (enabled || location.origin !== canonical.origin) return;
    const pageReferrer = referrerOrigin();
    enabled = true;
    window[disabledKey] = false;

    if (started) {
      gtag('consent', 'update', { analytics_storage: 'granted' });
      return;
    }
    started = true;
    window.dataLayer ??= [];
    window.gtag = gtag;
    gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    gtag('consent', 'update', { analytics_storage: 'granted' });
    const config = {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: location.hostname,
      cookie_expires: 90 * 86400,
      cookie_update: false,
      cookie_flags: 'SameSite=Lax;Secure',
      page_location: canonical.href,
      page_referrer: pageReferrer,
      ...campaignFields(new URLSearchParams(location.search)),
    };
    // Apply settings before gtag('js') so Google Tag's auto-init respects send_page_view and page_location.
    gtag('set', config);
    gtag('js', new Date());
    gtag('config', measurementId, config);
    track('page_view');

    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(script);
  }

  function disable() {
    if (enabled) {
      enabled = false;
      window[disabledKey] = true;
      gtag('consent', 'update', { analytics_storage: 'denied' });
    }

    try {
      const cookies = document.cookie.split(';').map(cookie => cookie.trim().split('=')[0]);
      for (const name of ['_ga', '_ga_' + measurementId.slice(2)]) {
        if (!cookies.includes(name)) continue;
        const expiry = `${name}=; Max-Age=0; Path=/; Secure`;
        document.cookie = expiry;
        document.cookie = expiry + '; Domain=' + location.hostname;
      }
    } catch {
      // Cookie access may be blocked independently of local storage.
    }
  }

  return { enable, disable, track };
}
