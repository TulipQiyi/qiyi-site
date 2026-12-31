import type { Language } from '../types';

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

export function formatNumber(value: number): string {
  return value.toLocaleString('en-US');
}

export function fill(template: string, values: Record<string, unknown>): string {
  let text = String(template);
  for (const [name, value] of Object.entries(values)) text = text.split(`{${name}}`).join(String(value));
  return text;
}

export function plain(value: string): string {
  return value
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, '\u00a0').replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, '&');
}

interface DayParts { year: number; month: number; day: number; hour: number; minute: number; }

function parts(stamp: string): DayParts {
  if (stamp.includes('T')) {
    const date = new Date(Date.parse(stamp) + 8 * 3600e3);
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate(), hour: date.getUTCHours(), minute: date.getUTCMinutes() };
  }
  const [year, month, day] = stamp.split('-').map(Number);
  return { year, month, day, hour: 0, minute: 0 };
}

export function formatDay(stamp: string, language: Language, year = false): string {
  const { year: y, month, day } = parts(stamp);
  if (language === 'en') return `${day} ${MONTHS[month - 1]}${year ? ` ${y}` : ''}`;
  return `${year ? `${y} 年 ` : ''}${month} 月 ${day} 日`;
}

export function formatClock(stamp: string): string {
  const { hour, minute } = parts(stamp);
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function dayInChina(stamp: string): string {
  return new Date(Date.parse(stamp) + 8 * 3600e3).toISOString().slice(0, 10);
}

export function numberFixed(value: number, digits: number): string {
  return value.toFixed(digits);
}
