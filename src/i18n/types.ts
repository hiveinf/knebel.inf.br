export interface UI {
  nav: {
    services: string;
    faq: string;
    contact: string;
    switchTo: string;
  };
  a11y: {
    skipToContent: string;
  };
  hero: {
    title: string;
    emphasis: string;
    description: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  services: {
    heading: string;
    items: Record<'software' | 'consulting' | 'support', { title: string; description: string }>;
  };
  faq: {
    heading: string;
    emphasis: string;
    items: Array<{ question: string; paragraphs: string[] }>;
  };
  contact: {
    heading: string;
    description: string;
    emphasis: string;
    email: string;
  };
}
