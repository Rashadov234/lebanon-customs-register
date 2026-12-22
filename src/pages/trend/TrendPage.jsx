import { Legend, YEAR_COLUMNS_LEGEND } from '../../components/Legend';
import { LoadingNote } from '../../components/LoadingNote';
import { PageHeader } from '../../components/PageHeader';
import { CountrySearch, GoodSearch } from '../../components/SearchBox';
import { SegmentedControl } from '../../components/SegmentedControl';
import { YearColumns } from '../../components/YearColumns';
import { useYearRecords } from '../../hooks/useTradeTotals';
import { DIRECTIONS, FIRST_YEAR, METRIC_OPTIONS, PARTIAL_YEAR } from '../../lib/constants';
import { formatAmount } from '../../lib/format';
import { amountOf, firstYearOf } from '../../lib/records';
import { useExplorer } from '../../state/ExplorerContext';
import './TrendPage.css';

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

/** "Trace a trend": in against out by year, for any partner, any good, or both. */
export function TrendPage() {
  const { filters, setMetric, trend, setTrend } = useExplorer();
  const { countryId, hsCode } = trend;
  const { metric } = filters;
  const records = useYearRecords(trend);
  const isDetailed = hsCode?.length > 4 || (countryId != null && Boolean(hsCode));
  const firstYear = firstYearOf(filters, isDetailed);

  return (
    <main className="container page-view">
      <PageHeader title="Trace a trend">
        What came in and what went out each year. Leave both boxes empty for all of Lebanon’s trade,
        or narrow it to one partner, one good, or that good with that partner.
      </PageHeader>
      <div className="card">
        <div className="trend__filters">
          <CountrySearch
            countryId={countryId}
            onChange={(id) => setTrend({ countryId: id, hsCode })}
          />
          <GoodSearch hsCode={hsCode} onChange={(code) => setTrend({ countryId, hsCode: code })} />
          <SegmentedControl options={METRIC_OPTIONS} value={metric} onChange={setMetric} />
        </div>
        {records ? (
          <>
            <p className="finding">{summarize(records, firstYear, metric)}</p>
            <Legend items={YEAR_COLUMNS_LEGEND} />
            <YearColumns records={records} firstYear={firstYear} metric={metric} />
          </>
        ) : (
          <LoadingNote />
        )}
      </div>
    </main>
  );
}
