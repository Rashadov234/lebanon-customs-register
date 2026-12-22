import { METRICS, PARTIAL_YEAR } from './constants';

/** 1234567 -> "1,234,567" */
export const formatNumber = (value) => Math.round(value).toLocaleString('en');

function formatDollars(dollars) {
  if (dollars >= 1e9) return `$${(dollars / 1e9).toFixed(1)}B`;
  if (dollars >= 1e6) return `$${(dollars / 1e6).toFixed(1)}M`;
  if (dollars >= 1e3) return `$${(dollars / 1e3).toFixed(1)}K`;
  return `$${Math.round(dollars)}`;
}

function formatWeight(kilograms) {
  const tonnes = kilograms / 1000;
  if (tonnes >= 1e6) return `${(tonnes / 1e6).toFixed(1)} Mt`;
  if (tonnes >= 1e3) return `${(tonnes / 1e3).toFixed(1)} kt`;
  if (tonnes >= 1) return `${formatNumber(tonnes)} t`;
  return `${Math.round(kilograms)} kg`;
}

/** Short amount for reading: "$21.9B" or "4.1 Mt". */
export const formatAmount = (amount, metric = METRICS.VALUE) =>
  metric === METRICS.WEIGHT ? formatWeight(amount) : formatDollars(amount);

/** Like formatAmount, without a trailing ".0": "$5B". For round numbers such as map key steps. */
export const formatRoundAmount = (amount, metric) => formatAmount(amount, metric).replace('.0', '');

/** Chart labels drop the decimal from 10K, 10M or 10 kt up, so that they fit above a column. */
export function formatChartLabel(amount, metric) {
  const label = formatAmount(amount, metric);
  const [, currency, digits, unit] = label.match(/^(\$?)([\d.]+)(.*)$/) ?? [];
  const canRound = ['K', 'M', ' kt'].includes(unit) && Number(digits) >= 10;
  return canRound ? `${currency}${Math.round(Number(digits))}${unit}` : label;
}

/** Share of a total: "26%", "<1%", or "–" when there is no total. */
export function formatPercent(part, total) {
  if (!total) return '–';
  const percent = (part / total) * 100;
  if (percent >= 1) return `${Math.round(percent)}%`;
  return percent > 0 ? '<1%' : '0%';
}

/** "870323" -> "8703.23" */
export function formatHsCode(code) {
  if (code.length <= 2) return code;
  if (code.length === 4) return `${code.slice(0, 2)}.${code.slice(2)}`;
  const groups = [code.slice(0, 4), code.slice(4, 6), code.slice(6)];
  return groups.filter(Boolean).join('.');
}

export const formatYear = (year) => (year === PARTIAL_YEAR ? `${year} (partial)` : String(year));

export const truncate = (text, maxLength) =>
  text.length > maxLength ? `${text.slice(0, maxLength - 1).trim()}…` : text;

/** ["a", "b", "c"] -> "a, b and c" */
export const formatList = (items) =>
  items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : (items[0] ?? '');
