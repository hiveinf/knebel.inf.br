import type { Service } from './routes';

interface ServiceInfo {
  title: string;
  description: string;
  detail: {
    name: string;
    heading: string;
    emphasis: string;
    intro: string;
    action: string;
    exampleTitle: string;
    example: string[];
    firstEmail: string[];
  };
}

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
    home: string;
    breadcrumb: string;
    related: string;
    firstEmail: string;
    items: Record<Service, ServiceInfo>;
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
