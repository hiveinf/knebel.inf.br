import type { Lang } from '../i18n';
import type { Page } from '../i18n/routes';

export const sources = ['linkedin', 'instagram', 'facebook', 'google', 'whatsapp', 'newsletter', 'partners', 'parceiros', 'print'];
export const media = ['social', 'email', 'referral', 'organic', 'cpc', 'qr'];
export const campaigns = {
  home: { pt: 'institucional', en: 'institucional' },
  software: { pt: 'software', en: 'software' },
  consulting: { pt: 'consultoria', en: 'consulting' },
  support: { pt: 'suporte', en: 'support' },
  calculator: { pt: 'automacao', en: 'automation' },
  comparator: { pt: 'comparador', en: 'comparator' },
} satisfies Record<Page, Record<Lang, string>>;

// Never pass arbitrary URL values to the tag, even if the other parameters are valid.
export function campaignFields(params: URLSearchParams) {
  function approved(key: string, values: string[]) {
    const value = params.get(key)?.toLowerCase();
    return value && values.includes(value) ? value : undefined;
  }
  return {
    campaign_source: approved('utm_source', sources),
    campaign_medium: approved('utm_medium', media),
    campaign_name: approved('utm_campaign', Object.values(campaigns).flatMap(pair => Object.values(pair))),
  };
}
