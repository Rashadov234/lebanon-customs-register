/**
 * Pure calculations on trade records. Nothing here touches React.
 *
 * Every dataset in the app is a flat list of records with the same amount fields:
 *
 *   { year, imports, exports, importsKg, exportsKg }     amounts in dollars and kilograms
 *
 * plus `countryId`, `hsCode`, or both, depending on what the dataset describes.
 *
 * `filters` is always { direction, metric, year }, where a null year means "all years".
 */
import {
  DIRECTIONS,
  FIRST_DETAILED_YEAR,
  FIRST_YEAR,
  METRICS,
  PARTIAL_YEAR,
} from './constants';

/** The one number a record stands for under the current direction and metric. */
export function amountOf(record, { direction, metric }) {
  const isWeight = metric === METRICS.WEIGHT;
  const imports = (isWeight ? record.importsKg : record.imports) ?? 0;
  const exports = (isWeight ? record.exportsKg : record.exports) ?? 0;
  if (direction === DIRECTIONS.IMPORTS) return imports;
  if (direction === DIRECTIONS.EXPORTS) return exports;
  return imports + exports;
}

/** First year a view can show. Weights and detailed goods start later than plain totals. */
export const firstYearOf = ({ metric }, isDetailed = false) =>
  isDetailed || metric === METRICS.WEIGHT ? FIRST_DETAILED_YEAR : FIRST_YEAR;

/** The chosen year, or null (all years) when it falls before the view's first year. */
export const activeYear = ({ year }, firstYear) => (year && year >= firstYear ? year : null);

/** Label for the period on show: "2024", "2026 (partial)" or "2016–2026". */
export function periodLabel(filters, firstYear) {
  const year = activeYear(filters, firstYear);
  if (!year) return `${firstYear}–${PARTIAL_YEAR}`;
  return year === PARTIAL_YEAR ? `${year} (partial)` : String(year);
}

export const recordsInYear = (records, year) =>
  year ? records.filter((record) => record.year === year) : records;

/** Total of all records under the filters. */
export function sumRecords(records, filters, isDetailed = false) {
  const year = activeYear(filters, firstYearOf(filters, isDetailed));
  return recordsInYear(records, year).reduce(
    (total, record) => total + amountOf(record, filters),
    0,
  );
}

/**
 * Groups records and totals each group, largest first. Empty groups are left out.
 * Returns [{ key, total }].
 */
export function rankTotals(records, keyOf, filters, isDetailed = false) {
  const year = activeYear(filters, firstYearOf(filters, isDetailed));
  const totals = new Map();
  for (const record of records) {
    if (year && record.year !== year) continue;
    const amount = amountOf(record, filters);
    if (!amount) continue;
    const key = keyOf(record);
    totals.set(key, (totals.get(key) ?? 0) + amount);
  }
  return [...totals]
    .map(([key, total]) => ({ key, total }))
    .sort((a, b) => b.total - a.total);
}

/** Groups records and adds up all four amounts of each group, for tables. */
export function groupAmounts(records, keyOf) {
  const groups = new Map();
  for (const record of records) {
    const key = keyOf(record);
    let group = groups.get(key);
    if (!group) {
      group = { key, imports: 0, exports: 0, importsKg: 0, exportsKg: 0 };
      groups.set(key, group);
    }
    group.imports += record.imports ?? 0;
    group.exports += record.exports ?? 0;
    group.importsKg += record.importsKg ?? 0;
    group.exportsKg += record.exportsKg ?? 0;
  }
  return [...groups.values()];
}

/** Adds records up into one record per year, in order. */
export const totalsByYear = (records) =>
  groupAmounts(records, (record) => record.year)
    .map(({ key, ...amounts }) => ({ year: key, ...amounts }))
    .sort((a, b) => a.year - b.year);

/** One entry per year from firstYear on, with empty years filled in, so that charts have no gaps. */
export function fillYears(yearRecords, firstYear) {
  const byYear = new Map(yearRecords.map((record) => [record.year, record]));
  const years = Array.from({ length: PARTIAL_YEAR - firstYear + 1 }, (_, i) => firstYear + i);
  return years.map((year) => byYear.get(year) ?? { year });
}

export const isInside = (hsCode) => (record) => record.hsCode.startsWith(hsCode);
export const hsCodeAtLevel = (level) => (record) => record.hsCode.slice(0, level);
export const countryIdOf = (record) => record.countryId;
