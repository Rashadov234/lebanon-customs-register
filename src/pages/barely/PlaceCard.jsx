import { useEffect, useMemo, useRef } from 'react';
import { ColorDot } from '../../components/ColorDot';
import { DetailHeader } from '../../components/DetailHeader';
import { Flag } from '../../components/Flag';
import { scrollBehavior } from '../../hooks/useMediaQuery';
import {
  DIRECTIONS,
  FIRST_DETAILED_YEAR,
  FIRST_YEAR,
  LAST_FULL_YEAR,
  METRICS,
  PARTIAL_YEAR,
} from '../../lib/constants';
import { formatAmount } from '../../lib/format';
import { kindOfGood } from '../../lib/goods';
import { hsCodeAtLevel, rankTotals } from '../../lib/records';
import { useCustomsData, usePartnerHeadingValues } from '../../state/CustomsDataContext';
import { useExplorer } from '../../state/ExplorerContext';
import { describePlace } from './places';
import './PlaceCard.css';
import { t } from '../../i18n';

const GOODS_SHOWN = 6;
const ALL_TRADE_IN_DOLLARS = { direction: DIRECTIONS.BOTH, metric: METRICS.VALUE, year: null };

/** The largest goods traded with a place, leaving out the partial year. */
function useMainGoods(countryId) {
  const records = usePartnerHeadingValues();
  return useMemo(() => {
    if (!records || countryId === undefined) return [];
    const own = records.filter(
      (record) => record.countryId === countryId && record.year < PARTIAL_YEAR,
    );
    return rankTotals(own, hsCodeAtLevel(4), ALL_TRADE_IN_DOLLARS, true).slice(0, GOODS_SHOWN);
  }, [records, countryId]);
}

export function PlaceCard({ place, onClose }) {
  const { countryByIso2, goods } = useCustomsData();
  const { openDetail } = useExplorer();
  const countryId = countryByIso2.get(place.iso2)?.id;
  const mainGoods = useMainGoods(countryId);
  const cardRef = useRef(null);
  const total = place.imports + place.exports;

  useEffect(() => {
    cardRef.current.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() });
  }, []);

  return (
    <div className="card place-card" ref={cardRef}>
      <DetailHeader
        icon={place.flagIndex >= 0 && <Flag index={place.flagIndex} width={40} />}
        title={place.name}
        subtitle={place.status}
        amount={total ? formatAmount(total) : t('barely.nothing')}
        onClose={onClose}
      />
      {total > 0 && (
        <div className="stats">
          <span>
            {FIRST_YEAR}–{LAST_FULL_YEAR}
          </span>
          <span>
            {t('common.in')} <b>{formatAmount(place.imports)}</b>
          </span>
          <span>
            {t('common.out')} <b>{formatAmount(place.exports)}</b>
          </span>
        </div>
      )}
      <p className="place-card__text">{describePlace(place)}</p>
      {mainGoods.length > 0 && (
        <>
          <h4>{t('barely.mainGoods', { from: FIRST_DETAILED_YEAR, to: LAST_FULL_YEAR })}</h4>
          <div className="bar-list">
            {mainGoods.map(({ key: hsCode, total: goodTotal }) => (
              <button
                key={hsCode}
                type="button"
                onClick={() => openDetail({ countryId, hsCode })}
              >
                <span className="bar-list__name">
                  <ColorDot color={kindOfGood(hsCode).color} />
                  <span>{goods.nameOf(hsCode)}</span>
                </span>
                <span className="number">{formatAmount(goodTotal)}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
