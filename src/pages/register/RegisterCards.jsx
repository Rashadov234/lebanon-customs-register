import { formatHsCode, formatNumber } from '../../lib/format';
import { kindOfGood } from '../../lib/goods';
import { useCustomsData } from '../../state/CustomsDataContext';
import { REGISTER_VIEWS } from '../../state/ExplorerContext';
import { showsGoods } from './registerRows';
import { RowIcon } from './RegisterTable';
import './RegisterCards.css';

/** The register as a grid of cards. */
export function RegisterCards({ rows, view, nameOfRow, onOpenRow }) {
  const { countryById } = useCustomsData();
  const isYears = view === REGISTER_VIEWS.YEARS;

  function groupLabel(key) {
    if (isYears) return '';
    if (showsGoods(view)) return `HS ${formatHsCode(key)} · ${kindOfGood(key).name}`;
    return countryById.get(key).region;
  }

  return (
    <div className="register-cards">
      {rows.map(({ key, imports, exports }) => (
        <button key={key} type="button" disabled={isYears} onClick={() => onOpenRow(key)}>
          <span className="register-cards__name">
            {!isYears && <RowIcon rowKey={key} view={view} />}
            <span>{nameOfRow(key)}</span>
          </span>
          <small>{groupLabel(key)}</small>
          <small>
            In <b className="number">${formatNumber(imports)}</b> &nbsp; Out{' '}
            <b className="number">${formatNumber(exports)}</b>
          </small>
        </button>
      ))}
    </div>
  );
}
