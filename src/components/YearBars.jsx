import { PARTIAL_YEAR } from '../lib/constants';
import { formatAmount, formatYear } from '../lib/format';
import { amountOf, fillYears } from '../lib/records';
import { useExplorer } from '../state/ExplorerContext';
import { useTooltip } from './Tooltip';
import './YearBars.css';

/** A small bar chart by year. Clicking a year filters the whole site to it, or clears the filter. */
export function YearBars({ records, firstYear }) {
  const { filters, toggleYear } = useExplorer();
  const tooltip = useTooltip();
  const bars = fillYears(records, firstYear).map((record) => ({
    year: record.year,
    amount: amountOf(record, filters),
  }));
  const largest = Math.max(1, ...bars.map(({ amount }) => amount));

  return (
    <>
      <div className={`year-bars year-bars--${filters.direction}`}>
        {bars.map(({ year, amount }) => {
          const label = formatAmount(amount, filters.metric);
          return (
            <button
              key={year}
              type="button"
              className={filters.year === year ? 'year-bars__bar--on' : ''}
              aria-label={`${year}, ${label}`}
              onClick={() => toggleYear(year)}
              {...tooltip(`${formatYear(year)}: ${label}`)}
            >
              <i style={{ height: `${(amount / largest) * 100}%` }} />
            </button>
          );
        })}
      </div>
      <div className="year-bars__axis">
        <span>{firstYear}</span>
        <span>{PARTIAL_YEAR}</span>
      </div>
    </>
  );
}
