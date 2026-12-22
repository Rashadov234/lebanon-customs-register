import notes from '../../data/barely-traded-notes.json';
import { FIRST_YEAR, LAST_FULL_YEAR, PARTIAL_YEAR } from '../../lib/constants';
import { formatAmount } from '../../lib/format';

/**
 * Groups of places by total trade in dollars, from `min` up to but not including `max`.
 * A `max` of 0 means no trade at all.
 */
export const SIZE_BANDS = notes.sizeBands.map(({ title, min, max }) => ({
  title,
  includes: (total) => (max === 0 ? total === 0 : total > 0 && total >= min && total < max),
}));

/** Places the portal lists as barely traded that did not pass the check, and why. */
export const LEFT_OUT = notes.leftOut;

const YEAR_COUNT = LAST_FULL_YEAR - FIRST_YEAR + 1;

/** When the trade was recorded, or why there is none. */
function describeYears({ iso2, largestYear, largestYearTotal, yearsRecorded }) {
  if (yearsRecorded === 1) return `All of it was recorded in ${largestYear}.`;
  if (yearsRecorded) {
    return `Recorded in ${yearsRecorded} of the ${YEAR_COUNT} years. The largest was ${largestYear}, at ${formatAmount(largestYearTotal)}.`;
  }
  return (
    notes.noEntryReasons[iso2] ??
    `No import or export is filed under this name from ${FIRST_YEAR} to ${LAST_FULL_YEAR}.`
  );
}

/** The sentences on a place's card: when it traded, and anything unusual about its figures. */
export function describePlace(place) {
  const { iso2, portalTotal, added2026, uninhabited } = place;
  const sentences = [describeYears(place)];
  if (notes.extraNotes[iso2]) sentences.push(notes.extraNotes[iso2]);
  if (portalTotal !== undefined) {
    sentences.push(
      portalTotal
        ? `The portal’s own page shows ${formatAmount(portalTotal)}.`
        : 'The portal’s own page leaves it out.',
    );
  }
  if (added2026) {
    sentences.push(
      `Another ${formatAmount(added2026)} came in the first months of ${PARTIAL_YEAR}, which takes it past $1M.`,
    );
  }
  if (uninhabited) {
    sentences.push('Nobody lives there, so the entry may be a coding mistake at customs.');
  }
  return sentences.join(' ');
}
