import { ar } from './ar';

const dictionaries = {
  ar,
};

export function getDictionary(locale = 'ar') {
  return dictionaries[locale] || dictionaries.ar;
}

export const defaultLocale = 'ar';
export const supportedLocales = ['ar', 'en'];
