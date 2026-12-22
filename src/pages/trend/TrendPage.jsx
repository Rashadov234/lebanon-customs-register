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
  FIRST_YEAR,
  METRIC_OPTIONS,
  METRICS,
  PARTIAL_YEAR,
} from '../../lib/constants';
import { formatAmount } from '../../lib/format';
import { amountOf, firstYearOf } from '../../lib/records';
import { useCustomsData } from '../../state/CustomsDataContext';
import { useExplorer } from '../../state/ExplorerContext';
import { YearHighlights } from './YearHighlights';
import './TrendPage.css';

const DEFAULT_YEAR = 2020;

const TEXT = {
  [METRICS.VALUE]: {
    title: 'Imports fell 41% in 2020 and only passed their 2019 level in 2025',
    note: '2026 is a partial year.',
  },
  [METRICS.WEIGHT]: {
    title: 'Imports still weigh less than before the 2020 collapse',
    note: 'Weights start in 2016.',
  },
};

/** One or two sentences that sum up the chart. */
function summarize(records, firstYear, metric) {
  const shown = records.filter(({ year }) => year >= firstYear);
  const totalOf = (direction) =>
    shown.reduce((sum, record) => sum + amountOf(record, { direction, metric }), 0);
  const imports = totalOf(DIRECTIONS.IMPORTS);
  const exports = totalOf(DIRECTIONS.EXPORTS);
  if (!imports && !exports) return 'Nothing recorded for this choice.';

  const isMostlyImports = imports >= exports;
  const larger = {
    direction: isMostlyImports ? DIRECTIONS.IMPORTS : DIRECTIONS.EXPORTS,
    metric,
  };
  const peak = shown.reduce((best, record) =>
    amountOf(record, larger) > amountOf(best, larger) ? record : best,
  );
  const sentences = [
    `${formatAmount(imports, metric)} came in and ${formatAmount(exports, metric)} went out over ${firstYear}–${PARTIAL_YEAR}.`,
    `${isMostlyImports ? 'Imports' : 'Exports'} peaked in ${peak.year}, at ${formatAmount(amountOf(peak, larger), metric)}.`,
  ];
  if (firstYear === FIRST_YEAR) sentences.push('Exports from 2016 leave out re-exports.');
  return sentences.join(' ');
}

/** "Trade with China", "Trade in Vehicles", or "Vehicles traded with China". */
function narrowedTitle({ countryId, hsCode }, { countryById, goods }) {
  const country = countryId != null ? countryById.get(countryId).name : null;
  const good = hsCode ? goods.plainName(hsCode) : null;
  if (country && good) return `${good} traded with ${country}, year by year`;
  if (country) return `Trade with ${country}, year by year`;
  return `Trade in ${good}, year by year`;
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
  const [chosenYear, setChosenYear] = useState(DEFAULT_YEAR);

  const isNarrowed = countryId != null || Boolean(hsCode);
  const isDetailed = hsCode?.length > 4 || (countryId != null && Boolean(hsCode));
  const firstYear = firstYearOf(filters, isDetailed);
  const year = chosenYear < firstYear ? DEFAULT_YEAR : chosenYear;
  const { title, note } = TEXT[filters.metric];

  return (
    <main className="container page-view">
      <PageHeader title="Trace a trend">
        What came in and what went out each year, 2011 to 2026. Leave both boxes empty for all of
        Lebanon’s trade, or narrow it to one partner, one good, or that good with that partner.
      </PageHeader>
      <div className="card">
        <div className="trend__filters">
          <CountrySearch
            countryId={countryId}
            onChange={(id) => setTrend({ countryId: id, hsCode })}
          />
          <GoodSearch hsCode={hsCode} onChange={(code) => setTrend({ countryId, hsCode: code })} />
          <SegmentedControl options={METRIC_OPTIONS} value={filters.metric} onChange={setMetric} />
        </div>
        <h3 className="trend__headline">{isNarrowed ? narrowedTitle(trend, data) : title}</h3>
        {records ? (
          <>
            <p className="finding trend__summary">
              {summarize(records, firstYear, filters.metric)}{' '}
              {isNarrowed ? note : `${note} Click a year to deal out what drove it.`}
            </p>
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
