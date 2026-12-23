import { useState } from 'react';
import { formatAmount, formatNumber } from '../lib/format';
import { kindOfGood } from '../lib/goods';
import { COLORS } from '../lib/constants';
import { useCustomsData } from '../state/CustomsDataContext';
import { useExplorer } from '../state/ExplorerContext';
import { ColorDot } from './ColorDot';
import { Flag } from './Flag';
import './BarList.css';
import { t } from '../i18n';

const MORE_AT_ONCE = 200;

/** The ranked list itself. rows: [{ key, icon, label, total }], largest first. */
function Bars({ rows, maxTotal, onSelect }) {
  const { direction, metric } = useExplorer().filters;
  return (
    <div className="bar-list" style={{ '--bar-color': COLORS[direction] }}>
      {rows.map(({ key, icon, label, total }) => (
        <button key={key} type="button" onClick={() => onSelect(key)}>
          <span className="bar-list__name">
            {icon}
            <span>{label}</span>
          </span>
          <span className="number">{formatAmount(total, metric)}</span>
          <span className="bar-list__track">
            <i style={{ width: `${(total / maxTotal) * 100}%` }} />
          </span>
        </button>
      ))}
    </div>
  );
}

/**
 * Shows the largest rows and a button for the rest.
 * Give it a React `key` that names its contents, so that it starts short again when they change.
 */
function ExpandableBars({ rows, initialCount, canExpand = true, maxTotal, onSelect }) {
  const [count, setCount] = useState(initialCount);
  if (!rows.length) {
    return <p className="note bar-list__empty">{t('common.nothingRecorded')}</p>;
  }

  const hiddenCount = rows.length - count;
  return (
    <>
      <Bars
        rows={rows.slice(0, count)}
        maxTotal={maxTotal ?? rows[0].total}
        onSelect={onSelect}
      />
      {canExpand && hiddenCount > 0 && (
        <button
          type="button"
          className="text-button"
          onClick={() => setCount(count + MORE_AT_ONCE)}
        >
          {t('common.showMore', {
            count: Math.min(MORE_AT_ONCE, hiddenCount),
            total: formatNumber(rows.length),
          })}
        </button>
      )}
    </>
  );
}

/** Ranked countries. totals: [{ key: countryId, total }] */
export function CountryBars({ totals, ...listProps }) {
  const { countryById } = useCustomsData();
  const rows = totals.map(({ key, total }) => {
    const country = countryById.get(key);
    return { key, total, label: country.name, icon: <Flag index={country.flagIndex} /> };
  });
  return <ExpandableBars rows={rows} {...listProps} />;
}

/** Ranked goods. totals: [{ key: hsCode, total }] */
export function GoodBars({ totals, ...listProps }) {
  const { goods } = useCustomsData();
  const rows = totals.map(({ key, total }) => ({
    key,
    total,
    label: goods.nameOf(key),
    icon: <ColorDot color={kindOfGood(key).color} />,
  }));
  return <ExpandableBars rows={rows} {...listProps} />;
}
