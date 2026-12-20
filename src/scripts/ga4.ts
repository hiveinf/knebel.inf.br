declare global {
  interface Window {
    dataLayer: IArguments[];
    gtag: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean;
  }
}

// Map only the campaign vocabulary we publish. Never forward arbitrary URL values.
function campaign() {
  const params = new URLSearchParams(location.search);
  function approved(key: string, values: string[]) {
    const value = params.get(key)?.toLowerCase();
    return value && values.includes(value) ? value : undefined;
  }
  return {
    campaign_source: approved('utm_source', ['linkedin', 'instagram', 'facebook', 'google', 'whatsapp', 'newsletter', 'partners', 'parceiros']),
    campaign_medium: approved('utm_medium', ['social', 'email', 'referral', 'organic', 'cpc', 'qr']),
    campaign_name: approved('utm_campaign', ['software', 'consultoria', 'consulting', 'suporte', 'support', 'institucional']),
  };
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

  function enable() {
    if (enabled || location.origin !== canonical.origin) return;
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
    gtag('js', new Date());
    gtag('config', measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: location.hostname,
      cookie_expires: 90 * 86400,
      cookie_update: false,
      cookie_flags: 'SameSite=Lax;Secure',
      page_location: canonical.href,
      page_referrer: document.referrer ? new URL(document.referrer).origin : '',
      ...campaign(),
    });
    track('page_view');

    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(script);
  }

  function disable() {
    if (!enabled) return;
    enabled = false;
    window[disabledKey] = true;
    gtag('consent', 'update', { analytics_storage: 'denied' });

    try {
      for (const name of ['_ga', '_ga_' + measurementId.slice(2)]) {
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
