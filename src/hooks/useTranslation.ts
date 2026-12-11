import en from '../locales/en.json';
import mr from '../locales/mr.json';
import te from '../locales/te.json';
import type { LanguageCode, LocalizedText } from '../types/wedding';

export type LocaleDictionary = typeof en;

const DICTIONARIES: Record<LanguageCode, LocaleDictionary> = {
  en,
  mr,
  te,
};

export function getDictionary(lang: LanguageCode): LocaleDictionary {
  return DICTIONARIES[lang] ?? en;
}

export function pickLocalized(text: LocalizedText, lang: LanguageCode): string {
  return text[lang] || text.en || text.mr || text.te || '';
}
