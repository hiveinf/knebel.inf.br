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
    items: Array<{ question: string; paragraphs: string[]; showCalculator?: boolean }>;
  };
  calculator: {
    count: string;
    before: string;
    after: string;
    calculate: string;
    reset: string;
    saved: string;
    added: string;
    same: string;
    month: string;
    year: string;
    pending: string;
    note: string;
    countError: string;
    minutesError: string;
    name: string;
    link: string;
    heading: string;
    emphasis: string;
    intro: string;
    exampleTitle: string;
    example: string;
    formula: string;
    nextTitle: string;
    next: string;
    action: string;
  };
  comparator: {
    currentMonthly: string;
    currentAdjust: string;
    newMonthly: string;
    migration: string;
    trainingHours: string;
    hourlyCost: string;
    calculate: string;
    reset: string;
    keepLabel: string;
    switchLabel: string;
    diffLabel: string;
    moreExpensive: string;
    cheaper: string;
    same: string;
    payback: string;
    noPayback: string;
    pending: string;
    note: string;
    amountError: string;
    hoursError: string;
    name: string;
    link: string;
    heading: string;
    emphasis: string;
    intro: string;
    exampleTitle: string;
    example: string;
    formula: string;
    nextTitle: string;
    next: string;
    action: string;
  };
  analytics: {
    settings: string;
    title: string;
    notice: string;
    more: string;
    data: string;
    choice: string;
    google: string;
    accept: string;
    decline: string;
    revoke: string;
    keep: string;
  };
  notFound: string;
  share: {
    home: string;
    calculator: { heading: string; emphasis: string };
    comparator: { heading: string; emphasis: string };
    art: Record<Service, string>;
  };
  copy: {
    email: { label: string; success: string };
    questions: { label: string; success: string };
    manual: string;
  };
  triage: {
    heading: string;
    note: string;
    kindLegend: string;
    kindError: string;
    kindTraining: string;
    toolLabel: string;
    toolPlaceholder: string;
    triedLabel: string;
    triedPlaceholder: string;
    screenLabel: string;
    screenPlaceholder: string;
    previewLabel: string;
    copyLabel: string;
    copied: string;
    mailtoLabel: string;
    resetLabel: string;
    sensitiveWarning: string;
    emptyNote: string;
    labels: {
      kind: string;
      tool: string;
      tried: string;
      screen: string;
    };
  };
  contact: {
    at: string;
    heading: string;
    description: string;
    emphasis: string;
    email: string;
  };
}
