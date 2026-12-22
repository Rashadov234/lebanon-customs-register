import { useYearRecords } from '../hooks/useTradeTotals';
import { DIRECTION_TEXT, FIRST_DETAILED_YEAR } from '../lib/constants';
import { formatAmount, truncate } from '../lib/format';
import { periodLabel, sumRecords } from '../lib/records';
import { useCustomsData } from '../state/CustomsDataContext';
import { useExplorer } from '../state/ExplorerContext';
import { DetailHeader } from './DetailHeader';
import { Flag } from './Flag';
import { InOutStats } from './InOutStats';
import { LoadingNote } from './LoadingNote';
import { YearBars } from './YearBars';

/** One good traded with one partner. */
export function PairDetails({ countryId, hsCode, onClose }) {
  const { countryById, goods } = useCustomsData();
  const { filters, openDetail, openInRegister, traceTrend } = useExplorer();
  const yearRecords = useYearRecords({ countryId, hsCode });
  const country = countryById.get(countryId);

  return (
    <>
      <DetailHeader
        icon={<Flag index={country.flagIndex} width={40} />}
        title={`${country.name}: ${goods.nameOf(hsCode)}`}
        onClose={onClose}
      />
      {yearRecords ? (
        <>
          <p className="headline-amount">
            {formatAmount(sumRecords(yearRecords, filters, true), filters.metric)}
          </p>
          <div className="stats">
            <span>
              {DIRECTION_TEXT[filters.direction].title},{' '}
              {periodLabel(filters, FIRST_DETAILED_YEAR)}
            </span>
            <InOutStats records={yearRecords} isDetailed />
          </div>
          <h4>Year by year</h4>
          <YearBars records={yearRecords} firstYear={FIRST_DETAILED_YEAR} />
        </>
      ) : (
        <LoadingNote />
      )}

      <div className="actions">
        <button type="button" className="pill" onClick={() => openDetail({ countryId })}>
          All goods with {country.name}
        </button>
        <button type="button" className="pill" onClick={() => openDetail({ hsCode })}>
          {truncate(goods.shortNameOf(hsCode), 38)}, all partners
        </button>
        <button
          type="button"
          className="pill"
          onClick={() => openInRegister({ countryId, hsCode })}
        >
          Open in the register
        </button>
        <button type="button" className="pill" onClick={() => traceTrend({ countryId, hsCode })}>
          Trace the trend
        </button>
      </div>
    </>
  );
}
