import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { resources } from '@/i18n/resources';

const i18n = createInstance();

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    compatibilityJSON: 'v4',
    interpolation: {
      escapeValue: false,
    },
  });
}

export { i18n };
