import { SegmentedControl } from '../../components/SegmentedControl';
import { YearSelect } from '../../components/YearSelect';
import { PAGES } from '../../hooks/useHashRoute';
import { DIRECTION_OPTIONS, METRIC_OPTIONS, PARTIAL_YEAR } from '../../lib/constants';
import { firstYearOf } from '../../lib/records';
import { useExplorer } from '../../state/ExplorerContext';
import './FilterBar.css';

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
          allYearsLabel={`All years, ${firstYear}–${PARTIAL_YEAR}`}
          onChange={setYear}
        />
        <a href={`#${PAGES.REGISTER}`}>Find a good or a country</a>
      </div>
    </div>
  );
}
