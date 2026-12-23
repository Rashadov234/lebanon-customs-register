import { useState } from 'react';
import { Legend, YEAR_COLUMNS_LEGEND } from '../../components/Legend';
import { LoadingNote } from '../../components/LoadingNote';
import { PageHeader } from '../../components/PageHeader';
import { CountrySearch, GoodSearch } from '../../components/SearchBox';
import { SegmentedControl } from '../../components/SegmentedControl';
import { YearColumns } from '../../components/YearColumns';
import { useYearRecords } from '../../hooks/useTradeTotals';
import {
  DIRECTIONS,
  FIRST_DETAILED_YEAR,
  FIRST_YEAR,
  LAST_FULL_YEAR,
  METRIC_OPTIONS,
  METRICS,
  PARTIAL_YEAR,
} from '../../lib/constants';
import { largestImportFall } from '../../lib/facts';
import { formatAmount } from '../../lib/format';
import { amountOf, firstYearOf } from '../../lib/records';
import { useCustomsData } from '../../state/CustomsDataContext';
import { useExplorer } from '../../state/ExplorerContext';
import { YearHighlights } from './YearHighlights';
import './TrendPage.css';
import { t } from '../../i18n';

const NOTES = {
  [METRICS.VALUE]: t('trend.note.value', { year: PARTIAL_YEAR }),
  [METRICS.WEIGHT]: t('trend.note.weight', { year: FIRST_DETAILED_YEAR }),
};

/** The headline for all of Lebanon's trade: its steepest fall in imports, and the recovery. */
function overviewTitle(fall, metric) {
  if (!fall) return t('trend.title.none');
  const { year, share, before, recoveredIn } = fall;
  const values = { percent: `${Math.round(share * 100)}%`, year, before, recovered: recoveredIn };
  const kind = metric === METRICS.WEIGHT ? 'weight' : 'value';
  return t(`trend.title.${kind}.${recoveredIn ? 'recovered' : 'notRecovered'}`, values);
}

/** One or two sentences that sum up the chart. */
function summarize(records, firstYear, metric) {
  const shown = records.filter(({ year }) => year >= firstYear);
  const totalOf = (direction) =>
    shown.reduce((sum, record) => sum + amountOf(record, { direction, metric }), 0);
  const imports = totalOf(DIRECTIONS.IMPORTS);
  const exports = totalOf(DIRECTIONS.EXPORTS);
  if (!imports && !exports) return t('common.nothingRecorded');

  const isMostlyImports = imports >= exports;
  const larger = {
    direction: isMostlyImports ? DIRECTIONS.IMPORTS : DIRECTIONS.EXPORTS,
    metric,
  };
  const peak = shown.reduce((best, record) =>
    amountOf(record, larger) > amountOf(best, larger) ? record : best,
  );
  const sentences = [
    t('trend.summary', {
      imports: formatAmount(imports, metric),
      exports: formatAmount(exports, metric),
      from: firstYear,
      to: PARTIAL_YEAR,
    }),
    t(`trend.peak.${larger.direction}`, {
      year: peak.year,
      amount: formatAmount(amountOf(peak, larger), metric),
    }),
  ];
  if (firstYear === FIRST_YEAR) {
    sentences.push(t('trend.reexports', { year: FIRST_DETAILED_YEAR }));
  }
  return sentences.join(' ');
}

/** "Trade with China", "Trade in Vehicles", or "Vehicles traded with China". */
function narrowedTitle({ countryId, hsCode }, { countryById, goods }) {
  const country = countryId != null ? countryById.get(countryId).name : null;
  const good = hsCode ? goods.plainName(hsCode) : null;
  if (country && good) return t('trend.title.pair', { good, country });
  if (country) return t('trend.title.country', { country });
  return t('trend.title.good', { good });
}

/**
 * "Trace a trend": imports and exports by year, for all trade or narrowed to a partner, a good, or
 * both. For all trade, the chosen year is explained in the cards below the chart.
 */
export function TrendPage() {
  const data = useCustomsData();
  const { filters, setMetric, trend, setTrend } = useExplorer();
  const { countryId, hsCode } = trend;
  const records = useYearRecords(trend);
  const [chosenYear, setChosenYear] = useState(null);

  const isNarrowed = countryId != null || Boolean(hsCode);
  const isDetailed = hsCode?.length > 4 || (countryId != null && Boolean(hsCode));
  const firstYear = firstYearOf(filters, isDetailed);
  const fall = largestImportFall(data.yearRecords, filters.metric);
  // Until a year is clicked, the cards explain the year of the steepest fall.
  const defaultYear = fall?.year ?? LAST_FULL_YEAR;
  const year = chosenYear && chosenYear >= firstYear ? chosenYear : defaultYear;
  const title = overviewTitle(fall, filters.metric);
  const note = NOTES[filters.metric];

  return (
    <main className="container page-view">
      <PageHeader title={t('trend.title')}>
        {t('trend.lede', { from: FIRST_YEAR, to: PARTIAL_YEAR })}
      </PageHeader>
      <div className="card">
        <div className="split-row trend__title-row">
          <h3 className="trend__headline">{isNarrowed ? narrowedTitle(trend, data) : title}</h3>
          <SegmentedControl options={METRIC_OPTIONS} value={filters.metric} onChange={setMetric} />
        </div>
        {records && (
          <p className="finding trend__summary">
            {summarize(records, firstYear, filters.metric)}{' '}
            {isNarrowed ? note : `${note} ${t('trend.clickYear')}`}
          </p>
        )}
        <div className="trend__filters">
          <CountrySearch
            countryId={countryId}
            onChange={(id) => setTrend({ countryId: id, hsCode })}
          />
          <GoodSearch hsCode={hsCode} onChange={(code) => setTrend({ countryId, hsCode: code })} />
        </div>
        {records ? (
          <>
            <Legend items={YEAR_COLUMNS_LEGEND} />
            <YearColumns
              records={records}
              firstYear={firstYear}
              metric={filters.metric}
              selectedYear={isNarrowed ? null : year}
              onSelectYear={isNarrowed ? null : setChosenYear}
            />
          </>
        ) : (
          <LoadingNote />
        )}
      </div>
      {!isNarrowed && <YearHighlights year={year} metric={filters.metric} />}
    </main>
  );
}
