import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './en.json';

// Add a language by adding its file here once a fluent speaker has checked it.
// eslint-disable-next-line import/no-named-as-default-member
void i18n.use(initReactI18next).init({
  resources: { en: { translation: en } },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
