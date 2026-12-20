import { createAnalytics } from './ga4';

const banner = document.querySelector<HTMLElement>('#analytics')!;
const settings = document.querySelector<HTMLButtonElement>('button[aria-controls="analytics"]')!;
const decline = banner.querySelector<HTMLButtonElement>('[data-decline]')!;
const accept = banner.querySelector<HTMLButtonElement>('[data-accept]')!;
const measurementId = banner.dataset.analytics!;
const storageKey = 'knebel:analytics:v1:' + measurementId;
const preferenceLifetime = 180 * 86400 * 1000;
const canonical = new URL(document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!.href);
const analytics = createAnalytics(measurementId, canonical, banner.dataset.page!);
const acceptText = accept.textContent!;
const declineText = decline.textContent!;
type Choice = 'granted' | 'denied';

function clearChoice() {
  try {
    localStorage.removeItem(storageKey);
  } catch {
    // Storage is unavailable. The preference only applies to the current page.
  }
}

function readChoice(): Choice | null {
  try {
    const value = localStorage.getItem(storageKey);
    if (value === null) return null;
    const saved = JSON.parse(value);
    if (typeof saved?.expires === 'number' && saved.expires > Date.now() &&
        (saved.choice === 'granted' || saved.choice === 'denied')) return saved.choice;
  } catch {
    // A corrupt preference is not consent.
  }
  clearChoice();
  return null;
}

function choose(choice: Choice) {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ choice, expires: Date.now() + preferenceLifetime }));
  } catch {
    // A failed write must not leave a saved grant in place after withdrawal.
    clearChoice();
  }
  applyChoice(choice);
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

function applyChoice(choice: Choice | null) {
  const allowed = choice === 'granted';
  showBanner(choice === null);
  accept.textContent = allowed ? accept.dataset.keep! : acceptText;
  decline.textContent = allowed ? decline.dataset.revoke! : declineText;
  if (allowed) analytics.enable();
  else analytics.disable();
}

if (location.origin === canonical.origin) {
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

  const calculator = document.querySelector<HTMLFormElement>('#calculator');
  let recordedCalculation = false;
  calculator?.addEventListener('submit', () => {
    if (!recordedCalculation && calculator.checkValidity()) {
      recordedCalculation = analytics.track('calculator_use');
    }
  });

  document.addEventListener('email-copied', () => {
    analytics.track('email_copy', { link_position: 'general' });
  });

  // The CDN may rewrite mailto links. Never send their URLs or visible labels.
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a');
    if (!link) return;
    const { contactCta, email, service } = link.dataset;
    if (contactCta) analytics.track('contact_cta_click', { link_position: contactCta });
    if (email) analytics.track('email_click', { link_position: email });
    if (service) analytics.track('service_click', {
      link_position: banner.dataset.page === 'home' ? 'services' : 'related',
      selected_service: service,
    });
  });
}
