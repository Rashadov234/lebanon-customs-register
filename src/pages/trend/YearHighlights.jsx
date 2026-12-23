import { useMemo } from 'react';
import { ColorDot } from '../../components/ColorDot';
import { Flag } from '../../components/Flag';
import {
  DIRECTIONS,
  FIRST_DETAILED_YEAR,
  FIRST_YEAR,
  METRICS,
  PARTIAL_YEAR,
} from '../../lib/constants';
import { formatAmount, formatYear } from '../../lib/format';
import { kindOfGood } from '../../lib/goods';
import { amountOf, countryIdOf, hsCodeAtLevel, rankTotals } from '../../lib/records';
import { useCustomsData } from '../../state/CustomsDataContext';
import { useExplorer } from '../../state/ExplorerContext';
import './YearHighlights.css';
import { t } from '../../i18n';

const toHeading = hsCodeAtLevel(4);

/**
 * A year can be compared with the one before when both are complete and come from the same source.
 * The source changes in 2016, and 2026 is not over.
 */
const canCompare = (year) =>
  year > FIRST_YEAR && year !== FIRST_DETAILED_YEAR && year < PARTIAL_YEAR;

/** Goods whose imports rose and fell the most since the year before. */
function findLargestChanges(headingRecords, year, metric) {
  const filters = { direction: DIRECTIONS.IMPORTS, metric };
  const changes = new Map();
  for (const record of headingRecords) {
    if (record.year !== year && record.year !== year - 1) continue;
    const amount = amountOf(record, filters);
    const change = record.year === year ? amount : -amount;
    changes.set(record.hsCode, (changes.get(record.hsCode) ?? 0) + change);
  }
  const sorted = [...changes].sort((a, b) => b[1] - a[1]);
  return { rise: sorted[0], fall: sorted.at(-1) };
}

function findHighlights({ countryRecords, headingRecords }, year, metric) {
  const largest = (records, keyOf, direction) =>
    rankTotals(records, keyOf, { direction, metric, year })[0];
  const { IMPORTS, EXPORTS } = DIRECTIONS;
  const supplier = largest(countryRecords, countryIdOf, IMPORTS);
  const customer = largest(countryRecords, countryIdOf, EXPORTS);
  const imported = largest(headingRecords, toHeading, IMPORTS);
  const exported = largest(headingRecords, toHeading, EXPORTS);
  const format = (amount) => formatAmount(amount, metric);

  const highlights = [
    { title: t('highlights.largestSupplier'), countryId: supplier.key, text: format(supplier.total) },
    { title: t('highlights.largestCustomer'), countryId: customer.key, text: format(customer.total) },
    { title: t('highlights.mostImported'), hsCode: imported.key, text: format(imported.total) },
    { title: t('highlights.mostExported'), hsCode: exported.key, text: format(exported.total) },
  ];
  if (canCompare(year)) {
    const { rise, fall } = findLargestChanges(headingRecords, year, metric);
    highlights.push(
      {
        title: t('highlights.biggestRise'),
        hsCode: rise[0],
        text: t('highlights.rise', { amount: format(rise[1]), year: year - 1 }),
      },
      {
        title: t('highlights.biggestFall'),
        hsCode: fall[0],
        text: t('highlights.fall', { amount: format(-fall[1]), year: year - 1 }),
      },
    );
  }
  return highlights;
}

function HighlightCard({ highlight, delay }) {
  const { countryById, goods } = useCustomsData();
  const { openDetail } = useExplorer();
  const { title, countryId, hsCode, text } = highlight;
  const country = countryById.get(countryId);
  return (
    <button
      type="button"
      style={{ animationDelay: `${delay}ms` }}
      onClick={() => openDetail({ countryId, hsCode })}
    >
      <small>{title}</small>
      <b>
        {country ? (
          <Flag index={country.flagIndex} />
        ) : (
          <ColorDot color={kindOfGood(hsCode).color} />
        )}
        <span>{country ? country.name : goods.nameOf(hsCode)}</span>
      </b>
      <em>{text}</em>
    </button>
  );
}

/** The card under the timeline: what drove the chosen year. */
export function YearHighlights({ year, metric }) {
  const data = useCustomsData();
  const highlights = useMemo(() => findHighlights(data, year, metric), [data, year, metric]);

  const record = data.yearRecords.find((candidate) => candidate.year === year);
  const imports = amountOf(record, { direction: DIRECTIONS.IMPORTS, metric });
  const exports = amountOf(record, { direction: DIRECTIONS.EXPORTS, metric });
  const ratio = (imports / exports).toFixed(1);

  return (
    <div className="card year-highlights">
      <div className="year-highlights__header">
        <h3>{formatYear(year)}</h3>
        <span className="stats">
          <span>
            {t('common.in')} <b>{formatAmount(imports, metric)}</b>
          </span>
          <span>
            {t('common.out')} <b>{formatAmount(exports, metric)}</b>
          </span>
          <span>
            {t(metric === METRICS.WEIGHT ? 'highlights.ratio.weight' : 'highlights.ratio.value', {
              ratio,
            })}
          </span>
        </span>
      </div>
      {/* The key deals the cards out again for each year. */}
      <div className="year-highlights__cards" key={`${year}-${metric}`}>
        {highlights.map((highlight, index) => (
          <HighlightCard key={highlight.title} highlight={highlight} delay={index * 70} />
        ))}
      </div>
    </div>
  );
}
