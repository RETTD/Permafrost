import React, { useEffect } from 'react';

import { i18n } from '@/i18n';
import { useAppStore } from '@/store/useAppStore';

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useAppStore((state) => state.language);
  const hydrated = useAppStore((state) => state.hydrated);

  useEffect(() => {
    if (!hydrated || i18n.language === language) {
      return;
    }

    void i18n.changeLanguage(language);
  }, [hydrated, language]);

  if (!hydrated) {
    return null;
  }

  return children;
}
