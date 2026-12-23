import { useEffect, useMemo, useRef, useState } from 'react';
import { CountryBars, GoodBars } from '../../components/BarList';
import { ColorDot } from '../../components/ColorDot';
import { DetailHeader } from '../../components/DetailHeader';
import { scrollBehavior } from '../../hooks/useMediaQuery';
import { FIRST_DETAILED_YEAR, GOOD_KINDS, NOT_A_COUNTRY } from '../../lib/constants';
import { NODE_TYPES } from '../../lib/flow';
import { formatAmount } from '../../lib/format';
import { kindOfGood } from '../../lib/goods';
import { countryIdOf, hsCodeAtLevel, periodLabel, rankTotals } from '../../lib/records';
import { useCustomsData, usePartnerHeadings } from '../../state/CustomsDataContext';
import { useExplorer } from '../../state/ExplorerContext';
import './GroupBreakdown.css';
import { t } from '../../i18n';

const INITIAL_COUNT = 16;

/** The card under the flow diagram: the partners in a region, or the chapters in a kind of goods. */
export function GroupBreakdown({ node, onClose }) {
  const { countryById } = useCustomsData();
  const { filters, openDetail } = useExplorer();
  const records = usePartnerHeadings();
  const [showsAll, setShowsAll] = useState(false);
  const cardRef = useRef(null);
  const isRegion = node.type === NODE_TYPES.REGION;

  useEffect(() => {
    cardRef.current.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() });
  }, []);

  const totals = useMemo(() => {
    const isInRegion = ({ countryId }) => countryById.get(countryId)?.region === node.id;
    const isOfKind = ({ hsCode }) => kindOfGood(hsCode) === GOOD_KINDS[node.id];
    const members = (records ?? []).filter(isRegion ? isInRegion : isOfKind);
    return rankTotals(members, isRegion ? countryIdOf : hsCodeAtLevel(2), filters, true);
  }, [records, node.id, isRegion, countryById, filters]);

  const shown = showsAll ? totals : totals.slice(0, INITIAL_COUNT);
  const half = Math.ceil(shown.length / 2);
  const columns = [shown.slice(0, half), shown.slice(half)].filter((column) => column.length);

  let countKey = 'partners.groupChapters';
  if (isRegion) countKey = node.id === NOT_A_COUNTRY ? 'partners.groupLines' : 'partners.groupPartners';
  const Bars = isRegion ? CountryBars : GoodBars;
  const select = (key) => openDetail(isRegion ? { countryId: key } : { hsCode: key });

  return (
    <div className="card group-breakdown" ref={cardRef}>
      <DetailHeader
        icon={<ColorDot color={node.color} isLarge />}
        title={node.label}
        amount={formatAmount(node.total, filters.metric)}
        onClose={onClose}
      />
      <p className="stats">
        <span>
          {t(countKey, {
            count: totals.length,
            period: periodLabel(filters, FIRST_DETAILED_YEAR),
          })}
        </span>
      </p>
      <div className="two-columns">
        {columns.map((column) => (
          <div key={column[0].key}>
            <Bars
              key={column.length}
              totals={column}
              maxTotal={shown[0].total}
              initialCount={column.length}
              onSelect={select}
            />
          </div>
        ))}
      </div>
      {totals.length > shown.length && (
        <button type="button" className="text-button" onClick={() => setShowsAll(true)}>
          {t('partners.showAll', { count: totals.length })}
        </button>
      )}
    </div>
  );
}
