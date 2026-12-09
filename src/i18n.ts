import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en_CA.json'
import zh from './locales/zh_CN.json'
import { language } from './navigation'
void i18n.use(initReactI18next).init({
  lng: language === 'zh' ? 'zh_CN' : 'en_CA',
  fallbackLng: 'en_CA',
  initAsync: false,
  resources: { en_CA: { translation: en }, zh_CN: { translation: zh } },
  interpolation: { escapeValue: false },
})
