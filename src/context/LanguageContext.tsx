import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, translations } from '../i18n/translations';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: string, fallback?: string) => string;
  formatStatus: (status: string) => string;
  dir: 'ltr' | 'rtl';
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('silia_lang');
    return saved === 'ar' ? 'ar' : 'fr';
  });

  const dir: 'ltr' | 'rtl' = language === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    localStorage.setItem('silia_lang', language);
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
  }, [language, dir]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const toggleLanguage = () => {
    setLanguageState((prev) => (prev === 'fr' ? 'ar' : 'fr'));
  };

  const t = (key: string, fallback?: string): string => {
    const dict = translations[language] as Record<string, string>;
    const frDict = translations.fr as Record<string, string>;
    if (dict && dict[key]) {
      return dict[key];
    }
    if (frDict && frDict[key]) {
      return frDict[key];
    }
    return fallback || key;
  };

  const formatStatus = (status: string): string => {
    if (language === 'fr') return status;
    switch (status) {
      case 'Déclaration envoyée':
        return translations.ar.statusSent;
      case 'En cours de traitement':
        return translations.ar.statusProcessing;
      case 'En cours d’expertise':
        return translations.ar.statusExpertise;
      case 'Informations complémentaires demandées':
        return translations.ar.statusInfoRequested;
      case 'Acceptée':
        return translations.ar.statusAccepted;
      case 'Refusée':
        return translations.ar.statusRefused;
      case 'Dossier clôturé':
        return translations.ar.statusClosed;
      default:
        return status;
    }
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t,
        formatStatus,
        dir,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
