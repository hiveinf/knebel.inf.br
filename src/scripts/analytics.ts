import { createAnalytics } from './ga4';

type Choice = 'granted' | 'denied';
type Preference = { choice: Choice; expires: number };

export function initAnalytics() {
  const canonical = new URL(document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!.href);
  if (location.origin !== canonical.origin) return;

  const banner = document.querySelector<HTMLElement>('#analytics')!;
  const settings = document.querySelector<HTMLButtonElement>('button[aria-controls="analytics"]')!;
  const decline = banner.querySelector<HTMLButtonElement>('[data-decline]')!;
  const accept = banner.querySelector<HTMLButtonElement>('[data-accept]')!;
  const measurementId = banner.dataset.analytics!;
  const storageKey = 'knebel:analytics:v1:' + measurementId;
  const preferenceLifetime = 180 * 86400 * 1000;
  const analytics = createAnalytics(measurementId, canonical, banner.dataset.page!);
  const acceptText = accept.textContent!;
  const declineText = decline.textContent!;
  function clearChoice() {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Storage is unavailable. The preference only applies to the current page.
    }
  }

  function readChoice(): Preference | null {
    try {
      const value = localStorage.getItem(storageKey);
      if (value === null) return null;
      const saved = JSON.parse(value);
      const now = Date.now();
      if (Number.isSafeInteger(saved?.expires) && saved.expires > now && saved.expires <= now + preferenceLifetime &&
          (saved.choice === 'granted' || saved.choice === 'denied')) return saved;
    } catch {
      // A corrupt preference is not consent.
    }
    clearChoice();
    return null;
  }

  function choose(choice: Choice) {
    const saved = { choice, expires: Date.now() + preferenceLifetime };
    try {
      localStorage.setItem(storageKey, JSON.stringify(saved));
    } catch {
      // A failed write must not leave a saved grant in place after withdrawal.
      clearChoice();
    }
    applyChoice(saved);
  }

  let openedFromSettings = false;

  function showBanner(show: boolean) {
    banner.hidden = !show;
    settings.setAttribute('aria-expanded', String(show));
    if (!show) {
      banner.querySelector('details')!.open = false;
      if (openedFromSettings) settings.focus();
      openedFromSettings = false;
    }
  }

  let expires: number | undefined;
  let timer: number | undefined;

  function checkExpiry() {
    if (expires !== undefined && Date.now() >= expires) applyChoice(readChoice());
  }

  function scheduleExpiry() {
    window.clearTimeout(timer);
    if (expires === undefined) return;
    // Browser timers accept a signed 32-bit delay. A preference lasts much longer.
    const remaining = expires - Date.now();
    if (remaining <= 0) checkExpiry();
    else timer = window.setTimeout(scheduleExpiry, Math.min(remaining, 2_147_483_647));
  }

  function applyChoice(saved: Preference | null) {
    expires = saved?.expires;
    const allowed = saved?.choice === 'granted';
    showBanner(saved === null);
    accept.textContent = allowed ? accept.dataset.keep! : acceptText;
    decline.textContent = allowed ? decline.dataset.revoke! : declineText;
    if (allowed) analytics.enable();
    else analytics.disable();
    scheduleExpiry();
  }

  function track(name: string, params?: Record<string, string>) {
    // A background tab may not have run its timer yet.
    checkExpiry();
    return analytics.track(name, params);
  }

  settings.hidden = false;
  settings.onclick = () => {
    openedFromSettings = true;
    showBanner(true);
    decline.focus();
  };
  banner.onkeydown = event => {
    if (event.key === 'Escape') showBanner(false);
  };
  decline.onclick = () => choose('denied');
  accept.onclick = () => choose('granted');
  applyChoice(readChoice());
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) applyChoice(readChoice());
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) applyChoice(readChoice());
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkExpiry();
  });

  const calculator = document.querySelector<HTMLFormElement>('#calculator');
  let recordedCalculation = false;
  calculator?.addEventListener('submit', () => {
    if (!recordedCalculation && calculator.checkValidity()) {
      recordedCalculation = track('calculator_use');
    }
  });

  const comparator = document.querySelector<HTMLFormElement>('#comparator');
  let recordedComparison = false;
  comparator?.addEventListener('submit', () => {
    if (!recordedComparison && comparator.checkValidity()) {
      recordedComparison = track('comparator_use');
    }
  });

  document.addEventListener('email-copied', () => {
    track('email_copy', { link_position: 'general' });
  });

  // The CDN may rewrite mailto links. Never send their URLs or visible labels.
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a');
    if (!link) return;
    const { contactCta, email, service } = link.dataset;
    if (contactCta) track('contact_cta_click', { link_position: contactCta });
    if (email) track('email_click', { link_position: email });
    if (service) track('service_click', {
      link_position: banner.dataset.page === 'home' ? 'services' : 'related',
      selected_service: service,
    });
  });
}
