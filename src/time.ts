import { TIME_ZONE } from './settings.js';

const dateFormat = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' });
const offsetFormat = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, timeZoneName: 'longOffset' });

/** The calendar day (YYYY-MM-DD) in Evergy's time zone. */
export function localDate(epochSeconds: number): string {
  return dateFormat.format(new Date(epochSeconds * 1000));
}

/** Calendar arithmetic on YYYY-MM-DD, unaffected by daylight saving. */
export function addDays(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

/** Local midnight with its UTC offset, e.g. 2026-07-01T00:00:00-05:00. */
export function localMidnight(date: string): string {
  // Central midnight is 05:00 or 06:00 UTC. Clocks change at 02:00, so 05:00 UTC has midnight's offset.
  const parts = offsetFormat.formatToParts(new Date(`${date}T05:00:00Z`));
  const offset = parts.find((part) => part.type === 'timeZoneName')?.value.replace('GMT', '') || '+00:00';
  return `${date}T00:00:00${offset}`;
}

/** Parse an Opower timestamp to epoch seconds; ones without an offset are Central time. */
export function parseTimestamp(value: string): number {
  if (/(?:Z|[+-]\d{2}:?\d{2})$/i.test(value) && value.includes('T')) {
    return Math.round(Date.parse(value) / 1000);
  }
  const [date = '', time = '00:00:00'] = value.split('T');
  return Math.round(Date.parse(`${date}T${time}${localMidnight(date).slice(19)}`) / 1000);
}
