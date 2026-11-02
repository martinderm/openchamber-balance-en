export const formatTime = (timestamp: number, locale = 'en-US', date = false): string =>
  new Intl.DateTimeFormat(locale, {
    ...(date ? { month: 'numeric' as const, day: 'numeric' as const } : {}),
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(timestamp);

export const formatReset = (timestamp: number | null, locale = 'en-US', now = Date.now()): string | null => {
  if (!timestamp || !Number.isFinite(timestamp)) return null;
  if (timestamp <= now) return 'Reset time reached. Refresh.';
  const target = new Date(timestamp);
  const today = new Date(now);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const prefix = target.toDateString() === today.toDateString() ? 'Today ' : target.toDateString() === tomorrow.toDateString() ? 'Tomorrow ' : '';
  return `${prefix}${formatTime(timestamp, locale, !prefix)} reset`;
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
