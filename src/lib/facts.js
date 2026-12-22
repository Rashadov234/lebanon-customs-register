/**
 * Figures that the page text quotes, worked out from the data so that they stay right when the
 * data files change.
 */
import { DIRECTIONS, FIRST_DETAILED_YEAR, LAST_FULL_YEAR, METRICS } from './constants';
import { amountOf } from './records';

const IMPORTS_OF = (metric) => ({ direction: DIRECTIONS.IMPORTS, metric });

/** How many dollars of imports there are for each dollar of exports, over every year. */
export function importsPerExport(yearRecords) {
  const sumOf = (direction) =>
    yearRecords.reduce(
      (sum, record) => sum + amountOf(record, { direction, metric: METRICS.VALUE }),
      0,
    );
  const exports = sumOf(DIRECTIONS.EXPORTS);
  return exports ? sumOf(DIRECTIONS.IMPORTS) / exports : 0;
}

/**
 * The steepest one-year fall in imports among complete years, and the first later year that got
 * back above the year before the fall. Returns null when imports never fell.
 * { year, share, before, recoveredIn } where `before` is the year before the fall and
 * `recoveredIn` is null if imports have not recovered yet.
 */
export function largestImportFall(yearRecords, metric) {
  const firstYear = metric === METRICS.WEIGHT ? FIRST_DETAILED_YEAR : 0;
  const filters = IMPORTS_OF(metric);
  const amounts = new Map(
    yearRecords
      .filter(({ year }) => year >= firstYear && year <= LAST_FULL_YEAR)
      .map((record) => [record.year, amountOf(record, filters)]),
  );

  let fall = null;
  for (const [year, amount] of amounts) {
    const before = amounts.get(year - 1);
    if (!before || amount >= before) continue;
    const share = 1 - amount / before;
    if (!fall || share > fall.share) fall = { year, share, before: year - 1 };
  }
  if (!fall) return null;

  const level = amounts.get(fall.before);
  const recovery = [...amounts].find(([year, amount]) => year > fall.year && amount > level);
  return { ...fall, recoveredIn: recovery?.[0] ?? null };
}

/** How much less the HS4 goods tables add up to than the yearly totals, in imports, before 2016. */
export function earlyImportsGap({ yearRecords, headingRecords }) {
  const sumBefore = (records) =>
    records
      .filter(({ year }) => year < FIRST_DETAILED_YEAR)
      .reduce((sum, { imports }) => sum + imports, 0);
  return sumBefore(yearRecords) - sumBefore(headingRecords);
}
