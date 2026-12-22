import { useState } from 'react';
import { useCountryGoods, usePartnerTotals, useYearRecords } from '../hooks/useTradeTotals';
import { DIRECTION_TEXT, FIRST_DETAILED_YEAR, HS_LEVELS } from '../lib/constants';
import { formatAmount, formatPercent } from '../lib/format';
import { firstYearOf, periodLabel } from '../lib/records';
import { useCustomsData } from '../state/CustomsDataContext';
import { useExplorer } from '../state/ExplorerContext';
import { GoodBars } from './BarList';
import { DetailHeader } from './DetailHeader';
import { Flag } from './Flag';
import { InOutStats } from './InOutStats';
import { LoadingNote } from './LoadingNote';
import { YearBars } from './YearBars';
import './CountryDetails.css';

const LevelPicker = ({ level, onChange }) => (
  <div className="level-picker">
    {HS_LEVELS.map((option) => (
      <button
        key={option}
        type="button"
        className={option === level ? 'level-picker__option--on' : ''}
        onClick={() => onChange(option)}
      >
        HS{option}
      </button>
    ))}
  </div>
);

/** Everything about one partner: its rank, its trade by year, and its goods at any HS level. */
export function CountryDetails({ countryId, onClose }) {
  const { countryById } = useCustomsData();
  const { filters, openDetail, openInRegister, traceTrend } = useExplorer();
  const [level, setLevel] = useState(4);
  const partners = usePartnerTotals();
  const yearRecords = useYearRecords({ countryId });
  const goodsTotals = useCountryGoods(countryId, level);

  const country = countryById.get(countryId);
  const text = DIRECTION_TEXT[filters.direction];
  const firstYear = firstYearOf(filters);
  const rank = partners.findIndex(({ key }) => key === countryId);
  const total = rank < 0 ? 0 : partners[rank].total;
  const totalOfAll = partners.reduce((sum, partner) => sum + partner.total, 0);

  return (
    <>
      <DetailHeader
        icon={<Flag index={country.flagIndex} width={40} />}
        title={country.name}
        onClose={onClose}
      />
      <p className="headline-amount">{formatAmount(total, filters.metric)}</p>
      <div className="stats">
        <span>
          {text.title}, {periodLabel(filters, firstYear)}
        </span>
        {rank >= 0 && (
          <>
            <span>
              No. <b>{rank + 1}</b> of {partners.length}
            </span>
            <span>
              <b>{formatPercent(total, totalOfAll)}</b> of the total
            </span>
          </>
        )}
        <InOutStats records={yearRecords} />
      </div>

      <h4>Year by year</h4>
      <YearBars records={yearRecords} firstYear={firstYear} />

      <h4>
        Goods {text.goodsVerb} {country.name}, {periodLabel(filters, FIRST_DETAILED_YEAR)}
      </h4>
      <LevelPicker level={level} onChange={setLevel} />
      {goodsTotals ? (
        <GoodBars
          key={`${countryId}-${level}`}
          totals={goodsTotals}
          initialCount={12}
          onSelect={(hsCode) => openDetail({ countryId, hsCode })}
        />
      ) : (
        <LoadingNote />
      )}

      <div className="actions">
        <button type="button" className="pill" onClick={() => openInRegister({ countryId })}>
          Open in the register
        </button>
        <button type="button" className="pill" onClick={() => traceTrend({ countryId })}>
          Trace the trend
        </button>
      </div>
    </>
  );
}
