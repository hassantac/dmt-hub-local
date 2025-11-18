import i18n, { LanguageDetectorAsyncModule } from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { I18nManager, InteractionManager } from 'react-native';
import RNRestart from 'react-native-restart';
import * as translationEN from 'i18n/en.json';
import * as translationAR from 'i18n/ar.json';
import axios from 'axios';

const LANGUAGES = {
  en: 'en',
  ar: 'ar',
} as const;

const NAMESPACE = 'translation';

export const resources = {
  [LANGUAGES.en]: {
    [NAMESPACE]: translationEN,
  },
  [LANGUAGES.ar]: {
    [NAMESPACE]: translationAR,
  },
} as const;

const languageDetector: LanguageDetectorAsyncModule = {
  type: 'languageDetector',
  async: true,
  detect: callback => {
    AsyncStorage.getItem('app_language')
      .then(language => {
        if (language) {
          callback(language);
        } else {
          callback(LANGUAGES.en);
        }
      })
      .catch(error => {
        console.log(error);
        callback(LANGUAGES.en);
      });
  },
  init: () => {},
  cacheUserLanguage: lng => {
    AsyncStorage.setItem('app_language', lng);
  },
};

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    compatibilityJSON: 'v3',
    resources,
    fallbackLng: LANGUAGES.en,
    defaultNS: NAMESPACE,
    debug: __DEV__, // Only enable debug in development
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;

export const changeAppLanguage = async () => {
  const isCurrentLangArabic = I18nManager.isRTL === true;
  const newLang = isCurrentLangArabic ? LANGUAGES.en : LANGUAGES.ar;

  try {
    axios.interceptors.request.clear();
    axios.interceptors.response.clear();
    await AsyncStorage.setItem('app_language', newLang);
    const isLanguageChanged = await expectedLang(!isCurrentLangArabic);

    if (isLanguageChanged) {
      InteractionManager.runAfterInteractions(() => {
        i18n.changeLanguage(newLang);
        RNRestart.restart();
      });
    }
  } catch (error) {
    console.error('Error changing language:', error);
  }
};

export const fakeWait = (ms: number) =>
  new Promise(resolve => setTimeout(resolve, ms));

const expectedLang = async (
  expectedRtl: boolean,
  currentFunctionCount = 0
): Promise<boolean> => {
  const currentRtl = I18nManager.getConstants().isRTL;
  if (expectedRtl === currentRtl || currentFunctionCount > 2) return true;

  I18nManager.allowRTL(expectedRtl);
  I18nManager.forceRTL(expectedRtl);
  await fakeWait(1000);

  return expectedLang(expectedRtl, currentFunctionCount + 1);
};
