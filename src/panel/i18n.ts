import { createI18n, type I18n, type Translate } from '../shared/i18n.ts';

export { applyDocumentLanguage } from '../shared/i18n.ts';

/**
 * English fork: interface copy is written in English in the source, so no
 * lookup table is needed. `i18n.locale` still carries the host locale for
 * number and date formatting.
 */
export const i18n: I18n = createI18n({});
export const { t } = i18n;

/**
 * Service messages are English already; keep the seam so the panel and the
 * static build stay compatible with the upstream structure.
 */
export const serverText = (text: string | null | undefined, translate: Translate = t): string | null => (
  text == null ? null : translate(text)
);
