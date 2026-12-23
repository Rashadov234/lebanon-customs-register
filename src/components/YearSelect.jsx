import { PARTIAL_YEAR } from '../lib/constants';
import { formatYear } from '../lib/format';
import { t } from '../i18n';

/** A year menu, newest first, with a choice for all years. */
export function YearSelect({ year, firstYear, allYearsLabel, onChange }) {
  const years = [];
  for (let option = PARTIAL_YEAR; option >= firstYear; option -= 1) years.push(option);
  return (
    <select
      className="field"
      aria-label={t('common.year')}
      value={year ?? ''}
      onChange={(event) => onChange(event.target.value ? Number(event.target.value) : null)}
    >
      <option value="">{allYearsLabel}</option>
      {years.map((option) => (
        <option key={option} value={option}>
          {formatYear(option)}
        </option>
      ))}
    </select>
  );
}
