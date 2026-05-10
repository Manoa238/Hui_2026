import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import fr from '../assets/locales/fr.json';
import mg from '../assets/locales/mg.json';

const resources = {
  fr: { translation: fr },
  mg: { translation: mg },
};

// Detect user language
const locales = Localization.getLocales();
const languageCode = locales[0]?.languageCode || 'fr';

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: languageCode,
    fallbackLng: 'fr',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
