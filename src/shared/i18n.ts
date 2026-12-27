export type Language = 'en';

export type MessageParams = Record<string, string | number>;

export type Translate = (source: string, params?: MessageParams) => string;

export type Messages = Record<string, string>;

export type I18n = {
  t: Translate;
  readonly language: Language;
  readonly locale: string;
  setLocale(locale: string | null | undefined): boolean;
};

export const browserLocale = (): string => {
  if (typeof navigator !== 'undefined' && navigator.language) return navigator.language;
  return 'en';
};

export const languageOf = (_locale: string | null | undefined): Language => 'en';

const interpolate = (text: string, params?: MessageParams): string => {
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) => (
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match
  ));
};

/** Keeps source text but still fills placeholders. */
export const sourceTranslate: Translate = (source, params) => interpolate(source, params);

/**
 * The English fork keeps its copy in English in the source; an optional lookup
 * table can still override a string, and placeholders are always interpolated.
 * The host locale still drives number and date formatting through `locale`.
 */
export const createI18n = (messages: Messages, initialLocale = browserLocale()): I18n => {
  let locale = initialLocale || 'en';
  const language: Language = 'en';
  const t: Translate = (source, params) => interpolate(messages[source] ?? source, params);
  return {
    t,
    get language() { return language; },
    get locale() { return locale; },
    setLocale(next) {
      locale = next || browserLocale();
      return false;
    },
  };
};

export const applyDocumentLanguage = (_i18n: I18n): void => {
  document.documentElement.lang = 'en';
};
