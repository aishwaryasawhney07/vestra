/**
 * VESTRA — Multilingual Language Manager Service
 * Manages active language state, localStorage persistence, translation lookups with fallback,
 * and UI element translation.
 */

import { TRANSLATIONS } from './translations.js';

export class LanguageService {
  constructor() {
    this.currentLanguage = this.loadLanguage();
  }

  loadLanguage() {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('vestra_language') : null;
    return saved || 'en';
  }

  setLanguage(langCode) {
    if (!TRANSLATIONS[langCode]) {
      console.warn(`[LanguageService] Requested language '${langCode}' not found. Defaulting to 'en'.`);
      langCode = 'en';
    }
    this.currentLanguage = langCode;
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('vestra_language', langCode);
    }
    this.translateUI();
  }

  getLanguage() {
    return this.currentLanguage || 'en';
  }

  t(key) {
    const langDict = TRANSLATIONS[this.currentLanguage] || TRANSLATIONS['en'];
    if (langDict[key]) {
      return langDict[key];
    }
    // Fallback to English
    if (TRANSLATIONS['en'][key]) {
      return TRANSLATIONS['en'][key];
    }
    console.warn(`[LanguageService] Missing translation key: '${key}' in language: '${this.currentLanguage}'`);
    return key;
  }

  translateUI() {
    if (typeof document === 'undefined') return;

    // Translate data-i18n text elements
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (key) {
        el.textContent = this.t(key);
      }
    });

    // Translate data-i18n-placeholder elements
    const inputs = document.querySelectorAll('[data-i18n-placeholder]');
    inputs.forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) {
        el.placeholder = this.t(key);
      }
    });
  }
}

export const languageService = new LanguageService();
