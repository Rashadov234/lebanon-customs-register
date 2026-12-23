import { useState } from 'react';
import { useCountryGoods, usePartnerTotals, useYearRecords } from '../hooks/useTradeTotals';
import { FIRST_DETAILED_YEAR, HS_LEVELS } from '../lib/constants';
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
import { t } from '../i18n';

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
          {t(`direction.${filters.direction}.title`)}, {periodLabel(filters, firstYear)}
        </span>
        {rank >= 0 && (
          <>
            <span>{t('common.rank', { rank: rank + 1, count: partners.length })}</span>
            <span>{t('common.shareOfTotal', { share: formatPercent(total, totalOfAll) })}</span>
          </>
        )}
        <InOutStats records={yearRecords} />
      </div>

      <h4>{t('common.yearByYear')}</h4>
      <YearBars records={yearRecords} firstYear={firstYear} />

      <h4>
        {t(`country.goods.${filters.direction}`, {
          country: country.name,
          period: periodLabel(filters, FIRST_DETAILED_YEAR),
        })}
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
          {t('common.openInRegister')}
        </button>
        <button type="button" className="pill" onClick={() => traceTrend({ countryId })}>
          {t('common.traceTrend')}
        </button>
      </div>
    </>
  );
}
