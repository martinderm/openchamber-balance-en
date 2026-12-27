import { sourceTranslate, type Translate } from '../shared/i18n.ts';

export const formatTime = (timestamp: number, locale = 'en-US', date = false): string =>
  new Intl.DateTimeFormat(locale, {
    ...(date ? { month: 'numeric' as const, day: 'numeric' as const } : {}),
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(timestamp);

export const formatReset = (timestamp: number | null, locale = 'en-US', now = Date.now(), t: Translate = sourceTranslate): string | null => {
  if (!timestamp || !Number.isFinite(timestamp)) return null;
  if (timestamp <= now) return t('Reset time reached. Refresh.');
  const target = new Date(timestamp);
  const today = new Date(now);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const time = formatTime(timestamp, locale, target.toDateString() !== today.toDateString() && target.toDateString() !== tomorrow.toDateString());
  if (target.toDateString() === today.toDateString()) return t('Today {time} reset', { time });
  if (target.toDateString() === tomorrow.toDateString()) return t('Tomorrow {time} reset', { time });
  return t('{time} reset', { time });
};

export const formatStatusReset = (timestamp: number | null, locale = 'en-US', now = Date.now()): string | null => {
  if (!timestamp || !Number.isFinite(timestamp) || timestamp <= now) return null;
  const sameDay = new Date(timestamp).toDateString() === new Date(now).toDateString();
  return new Intl.DateTimeFormat(locale, sameDay
    ? { hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }
    : { month: 'short', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' },
  ).format(timestamp);
};

export const formatBalance = (value: number | null, unit: string, locale = 'en-US'): string => {
  if (value === null || !Number.isFinite(value)) return '—';
  const currency = unit === 'USD' || unit === '$' ? 'USD' : unit === 'CNY' || unit === '¥' ? 'CNY' : null;
  const number = new Intl.NumberFormat(locale, { minimumFractionDigits: currency ? 2 : 0, maximumFractionDigits: currency ? 2 : 1 }).format(value);
  return `${currency === 'USD' ? '$' : currency === 'CNY' ? '¥' : ''}${number}${currency ? '' : ` ${unit}`}`;
};
