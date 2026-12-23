import { isArabic, t } from '../i18n';
import { METRICS, PARTIAL_YEAR } from './constants';

/** 1234567 -> "1,234,567" */
export const formatNumber = (value) => Math.round(value).toLocaleString('en');

/** An amount split into a number and its unit: 21.9e9 dollars -> { number: 21.9, unit: 'billion' } */
function splitDollars(dollars) {
  if (dollars >= 1e9) return { number: dollars / 1e9, unit: 'billion', decimals: 1 };
  if (dollars >= 1e6) return { number: dollars / 1e6, unit: 'million', decimals: 1 };
  if (dollars >= 1e3) return { number: dollars / 1e3, unit: 'thousand', decimals: 1 };
  return { number: dollars, unit: 'one', decimals: 0 };
}

function splitWeight(kilograms) {
  const tonnes = kilograms / 1000;
  if (tonnes >= 1e6) return { number: tonnes / 1e6, unit: 'megatonne', decimals: 1 };
  if (tonnes >= 1e3) return { number: tonnes / 1e3, unit: 'kilotonne', decimals: 1 };
  if (tonnes >= 1) return { number: tonnes, unit: 'tonne', decimals: 0, isGrouped: true };
  return { number: kilograms, unit: 'kilogram', decimals: 0 };
}

/** Puts a number and its unit together in this page's language: "$21.9B" or "$21.9 مليار". */
function joinAmount({ number, unit, decimals, isGrouped }, metric) {
  const digits = isGrouped ? formatNumber(number) : number.toFixed(decimals);
  const key = metric === METRICS.WEIGHT ? 'amount.weight.' : 'amount.dollars.';
  return t(key + unit, { number: digits });
}

const splitAmount = (amount, metric) =>
  metric === METRICS.WEIGHT ? splitWeight(amount) : splitDollars(amount);

/** Short amount for reading: "$21.9B" or "4.1 Mt". */
export const formatAmount = (amount, metric = METRICS.VALUE) =>
  joinAmount(splitAmount(amount, metric), metric);

/** Like formatAmount, without a trailing ".0": "$5B". For round numbers such as map key steps. */
export function formatRoundAmount(amount, metric) {
  const parts = splitAmount(amount, metric);
  const isWhole = Number.isInteger(Number(parts.number.toFixed(parts.decimals)));
  return joinAmount({ ...parts, decimals: isWhole ? 0 : parts.decimals }, metric);
}

/** Chart labels drop the decimal from 10K, 10M or 10 kt up, so that they fit above a column. */
export function formatChartLabel(amount, metric) {
  const parts = splitAmount(amount, metric);
  const canRound = ['thousand', 'million', 'kilotonne'].includes(parts.unit) && parts.number >= 10;
  return joinAmount(canRound ? { ...parts, number: Math.round(parts.number), decimals: 0 } : parts, metric);
}

/**
 * In Arabic text the browser would move "$" and "%" to the other side of a number. Marking the
 * number as a left-to-right island keeps "$12.5" and "26%" as they are written.
 */
const keepLeftToRight = (text) => (isArabic ? `\u2066${text}\u2069` : text);

/** Share of a total: "26%", "<1%", or "–" when there is no total. */
export function formatPercent(part, total) {
  if (!total) return '–';
  const percent = (part / total) * 100;
  if (percent >= 1) return keepLeftToRight(`${Math.round(percent)}%`);
  return keepLeftToRight(percent > 0 ? '<1%' : '0%');
}

/** "870323" -> "8703.23" */
export function formatHsCode(code) {
  if (code.length <= 2) return code;
  if (code.length === 4) return `${code.slice(0, 2)}.${code.slice(2)}`;
  const groups = [code.slice(0, 4), code.slice(4, 6), code.slice(6)];
  return groups.filter(Boolean).join('.');
}

/** "2026 (partial)" for the year that is not over, else just the year. */
export const formatYear = (year) =>
  year === PARTIAL_YEAR ? t('year.partial', { year }) : String(year);

export const truncate = (text, maxLength) =>
  text.length > maxLength ? `${text.slice(0, maxLength - 1).trim()}…` : text;

/** ["a", "b", "c"] -> "a, b and c" (in Arabic "a، b وc") */
export const formatList = (items) =>
  items.length > 1
    ? `${items.slice(0, -1).join(t('list.separator'))}${t('list.lastSeparator')}${items.at(-1)}`
    : (items[0] ?? '');
