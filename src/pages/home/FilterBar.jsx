import { SegmentedControl } from '../../components/SegmentedControl';
import { YearSelect } from '../../components/YearSelect';
import { DIRECTION_OPTIONS, METRIC_OPTIONS, PARTIAL_YEAR } from '../../lib/constants';
import { firstYearOf } from '../../lib/records';
import { useExplorer } from '../../state/ExplorerContext';
import './FilterBar.css';
import { t } from '../../i18n';

/** The sticky bar that filters every section of the home page. */
export function FilterBar() {
  const { filters, setDirection, setMetric, setYear } = useExplorer();
  const firstYear = firstYearOf(filters);
  return (
    <div className="filter-bar">
      <div className="container">
        <SegmentedControl
          options={DIRECTION_OPTIONS}
          value={filters.direction}
          onChange={setDirection}
        />
        <SegmentedControl options={METRIC_OPTIONS} value={filters.metric} onChange={setMetric} />
        <YearSelect
          year={filters.year}
          firstYear={firstYear}
          allYearsLabel={t('common.allYears', { from: firstYear, to: PARTIAL_YEAR })}
          onChange={setYear}
        />
      </div>
    </div>
  );
}
