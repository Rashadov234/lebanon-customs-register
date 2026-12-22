import { useState } from 'react';
import { Legend, YEAR_COLUMNS_LEGEND } from '../../components/Legend';
import { YearColumns } from '../../components/YearColumns';
import { SECTIONS } from '../../hooks/useHashRoute';
import { METRICS } from '../../lib/constants';
import { firstYearOf } from '../../lib/records';
import { useCustomsData } from '../../state/CustomsDataContext';
import { useExplorer } from '../../state/ExplorerContext';
import { YearHighlights } from './YearHighlights';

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

/** "Timeline": imports and exports by year. The chosen year is explained in the card below. */
export function TimelineSection() {
  const { yearRecords } = useCustomsData();
  const { filters } = useExplorer();
  const [chosenYear, setChosenYear] = useState(DEFAULT_YEAR);
  const firstYear = firstYearOf(filters);
  const year = chosenYear < firstYear ? DEFAULT_YEAR : chosenYear;
  const { title, note } = TEXT[filters.metric];

  return (
    <section className="section" id={SECTIONS.TIMELINE}>
      <h2>{title}</h2>
      <p className="lede">
        Lebanon buys far more than it sells in every year on record. {note} Click a year to deal out
        what drove it.
      </p>
      <div className="card">
        <Legend items={YEAR_COLUMNS_LEGEND} />
        <YearColumns
          records={yearRecords}
          firstYear={firstYear}
          metric={filters.metric}
          selectedYear={year}
          onSelectYear={setChosenYear}
        />
      </div>
      <YearHighlights year={year} metric={filters.metric} />
    </section>
  );
}
