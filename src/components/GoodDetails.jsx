import {
  useGoodContents,
  usePartnerTotals,
  useYearRecords,
} from '../hooks/useTradeTotals';
import { DEEPEST_HS_LEVEL } from '../lib/constants';
import { formatAmount, formatHsCode, truncate } from '../lib/format';
import { parentCodes } from '../lib/goods';
import { firstYearOf, periodLabel, sumRecords } from '../lib/records';
import { useCustomsData } from '../state/CustomsDataContext';
import { useExplorer } from '../state/ExplorerContext';
import { CountryBars, GoodBars } from './BarList';
import { DetailHeader } from './DetailHeader';
import { InOutStats } from './InOutStats';
import { LoadingNote } from './LoadingNote';
import { YearBars } from './YearBars';
import './GoodDetails.css';
import { t } from '../i18n';

/** "Vehicles › Cars › HS 8703.23" */
function GoodBreadcrumb({ hsCode, onSelectGood }) {
  const { goods } = useCustomsData();
  const parents = parentCodes(hsCode);
  if (!parents.length) return null;
  return (
    <div className="good-breadcrumb">
      {parents.map((code) => (
        <span key={code}>
          <button type="button" onClick={() => onSelectGood(code)}>
            {truncate(goods.nameOf(code), 40)}
          </button>
          <span>›</span>
        </span>
      ))}
      <span>{t('common.hsCode', { code: formatHsCode(hsCode) })}</span>
    </div>
  );
}

/**
 * Everything about one good at any HS level: what is inside it, who it is traded with, and when.
 * Used by the side panel and, with isWide, by an opened tile on the home page.
 */
export function GoodDetails({ hsCode, isWide = false, onSelectGood, onClose }) {
  const { goods } = useCustomsData();
  const { filters, openDetail, openInRegister, traceTrend, showOnMap } = useExplorer();
  const yearRecords = useYearRecords({ hsCode });
  const contents = useGoodContents(hsCode);
  const partners = usePartnerTotals(hsCode);

  const isDetailed = hsCode.length > 4;
  const hasContents = hsCode.length < DEEPEST_HS_LEVEL;
  const firstYear = firstYearOf(filters, isDetailed);
  const records = yearRecords ?? [];
  const description = goods.descriptionOf(hsCode);

  const yearByYear = (
    <>
      <h4>{t('common.yearByYear')}</h4>
      <YearBars records={records} firstYear={firstYear} />
    </>
  );

  return (
    <>
      <GoodBreadcrumb hsCode={hsCode} onSelectGood={onSelectGood} />
      <DetailHeader
        title={goods.nameOf(hsCode)}
        amount={formatAmount(sumRecords(records, filters, isDetailed), filters.metric)}
        onClose={onClose}
      />
      <div className="stats">
        <span>
          {t('good.codeAndPeriod', {
            code: formatHsCode(hsCode),
            period: periodLabel(filters, firstYear),
          })}
        </span>
        <InOutStats records={records} isDetailed={isDetailed} />
      </div>
      {description && <p className="note good-details__description">{description}</p>}

      <div className={isWide ? 'two-columns' : ''}>
        <div>
          {hasContents ? (
            <>
              <h4>{t('good.inside', { level: hsCode.length + 2 })}</h4>
              {contents ? (
                <GoodBars
                  key={hsCode}
                  totals={contents}
                  initialCount={isWide ? 8 : 6}
                  onSelect={onSelectGood}
                />
              ) : (
                <LoadingNote />
              )}
            </>
          ) : (
            yearByYear
          )}
        </div>
        <div>
          <h4>
            {t(`direction.${filters.direction}.partnersHeading`)}
            {partners && t('good.partnerCount', { count: partners.length })}
          </h4>
          {partners ? (
            <CountryBars
              key={hsCode}
              totals={partners}
              initialCount={8}
              onSelect={(countryId) => openDetail({ countryId, hsCode })}
            />
          ) : (
            <LoadingNote />
          )}
        </div>
      </div>
      {hasContents && yearByYear}

      <div className="actions">
        <button type="button" className="pill" onClick={() => openInRegister({ hsCode })}>
          {t('common.openInRegister')}
        </button>
        <button type="button" className="pill" onClick={() => traceTrend({ hsCode })}>
          {t('common.traceTrend')}
        </button>
        <button type="button" className="pill" onClick={() => showOnMap(hsCode)}>
          {t('common.showOnMap')}
        </button>
      </div>
    </>
  );
}
