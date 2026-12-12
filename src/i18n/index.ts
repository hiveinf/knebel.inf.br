import type { UI } from './types';
import { pt } from './pt';
import { en } from './en';

export const languages = ['pt', 'en'] as const;
export type Lang = (typeof languages)[number];

export const translations: Record<Lang, UI> = { pt, en };
