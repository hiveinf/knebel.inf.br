export interface UI {
  nav: {
    services: string;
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
  contact: {
    heading: string;
    description: string;
    emphasis: string;
    email: string;
  };
}
