/** Helpers for register rows: { key, imports, exports, importsKg, exportsKg } */
import { formatHsCode, formatYear } from '../../lib/format';
import { REGISTER_VIEWS } from '../../state/ExplorerContext';

/** True when each row is a good, so the view is an HS level and the row key an HS code. */
export const showsGoods = (view) => typeof view === 'number';

/** Returns a function that names a row by its key: a good, a partner or a year. */
export function createRowNames(view, { goods, countryById }) {
  if (view === REGISTER_VIEWS.PARTNERS) return (countryId) => countryById.get(countryId).name;
  if (view === REGISTER_VIEWS.YEARS) return formatYear;
  return goods.plainName;
}

/** sortBy: 'code', 'name' or one of the four amounts. */
export function sortRows(rows, { sortBy, sortDescending, nameOfRow }) {
  const comparisons = {
    code: (a, b) => (a.key < b.key ? -1 : 1),
    name: (a, b) => nameOfRow(a.key).localeCompare(nameOfRow(b.key)),
  };
  const compare = comparisons[sortBy] ?? ((a, b) => a[sortBy] - b[sortBy]);
  const order = sortDescending ? -1 : 1;
  return [...rows].sort((a, b) => compare(a, b) * order);
}

const LABEL_HEADINGS = {
  [REGISTER_VIEWS.PARTNERS]: 'Partner',
  [REGISTER_VIEWS.YEARS]: 'Year',
};
export const labelHeading = (view) => LABEL_HEADINGS[view] ?? 'Good';

/** Tab-separated text that pastes into Excel or Google Sheets as columns. */
export function rowsToText(rows, view, nameOfRow) {
  const withCode = showsGoods(view);
  const amountHeadings = ['Imports USD', 'Exports USD', 'Imports kg', 'Exports kg'];
  const lines = rows.map(({ key, imports, exports, importsKg, exportsKg }) => [
    ...(withCode ? [formatHsCode(key)] : []),
    nameOfRow(key),
    imports,
    exports,
    importsKg,
    exportsKg,
  ]);
  const headings = [...(withCode ? ['Code'] : []), 'Name', ...amountHeadings];
  return [headings, ...lines].map((cells) => cells.join('\t')).join('\n');
}
