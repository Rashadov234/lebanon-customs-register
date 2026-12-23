import { ColorDot } from '../../components/ColorDot';
import { Flag } from '../../components/Flag';
import { formatHsCode, formatNumber } from '../../lib/format';
import { kindOfGood } from '../../lib/goods';
import { groupAmounts } from '../../lib/records';
import { useCustomsData } from '../../state/CustomsDataContext';
import { REGISTER_VIEWS } from '../../state/ExplorerContext';
import { labelHeading, showsGoods } from './registerRows';
import './RegisterTable.css';
import { t } from '../../i18n';

const AMOUNT_COLUMNS = [
  { field: 'imports', heading: t('register.column.imports') },
  { field: 'exports', heading: t('register.column.exports') },
  { field: 'importsKg', heading: t('register.column.importsKg') },
  { field: 'exportsKg', heading: t('register.column.exportsKg') },
];

const formatCell = (amount) => (amount ? formatNumber(amount) : '–');

/** The flag of a partner, or the coloured dot of a good. */
export function RowIcon({ rowKey, view }) {
  const { countryById } = useCustomsData();
  if (view === REGISTER_VIEWS.PARTNERS) return <Flag index={countryById.get(rowKey).flagIndex} />;
  return <ColorDot color={kindOfGood(rowKey).color} />;
}

function SortableHeading({ column, sorting, isNumeric, children }) {
  const { sortBy, sortDescending, onChange } = sorting;
  const arrow = sortDescending ? ' ↓' : ' ↑';
  return (
    <th className={isNumeric ? 'register-table__number' : ''}>
      <button type="button" onClick={() => onChange(column)}>
        {children}
        {column === sortBy && arrow}
      </button>
    </th>
  );
}

const AmountCells = ({ row }) =>
  AMOUNT_COLUMNS.map(({ field }) => (
    <td key={field} className="register-table__number">
      {formatCell(row[field])}
    </td>
  ));

/** The register as a sortable table. `allRows` feeds the total row; `rows` is the page on show. */
export function RegisterTable({ rows, allRows, view, nameOfRow, sorting, onOpenRow }) {
  const hasCodes = showsGoods(view);
  const [total] = groupAmounts(allRows, () => 'total');
  return (
    <div className="register-table">
      <table>
        <thead>
          <tr>
            {hasCodes && (
              <SortableHeading column="code" sorting={sorting}>
                {t('register.column.code')}
              </SortableHeading>
            )}
            <SortableHeading column="name" sorting={sorting}>
              {labelHeading(view)}
            </SortableHeading>
            {AMOUNT_COLUMNS.map(({ field, heading }) => (
              <SortableHeading key={field} column={field} sorting={sorting} isNumeric>
                {heading}
              </SortableHeading>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="register-table__total">
            {hasCodes && <td />}
            <td>{t('register.total')}</td>
            <AmountCells row={total ?? {}} />
          </tr>
          {rows.map((row) => (
            <tr key={row.key}>
              {hasCodes && <td className="register-table__code">{formatHsCode(row.key)}</td>}
              <td>
                {view === REGISTER_VIEWS.YEARS ? (
                  nameOfRow(row.key)
                ) : (
                  <button type="button" onClick={() => onOpenRow(row.key)}>
                    <RowIcon rowKey={row.key} view={view} />
                    <span>{nameOfRow(row.key)}</span>
                  </button>
                )}
              </td>
              <AmountCells row={row} />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
