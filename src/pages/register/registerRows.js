/** Helpers for register rows: { key, imports, exports, importsKg, exportsKg } */
import { formatYear } from '../../lib/format';
import { REGISTER_VIEWS } from '../../state/ExplorerContext';
import { t } from '../../i18n';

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
  [REGISTER_VIEWS.PARTNERS]: t('register.column.partner'),
  [REGISTER_VIEWS.YEARS]: t('register.column.year'),
};
export const labelHeading = (view) => LABEL_HEADINGS[view] ?? t('register.column.good');
