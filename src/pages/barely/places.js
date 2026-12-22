import { formatAmount } from '../../lib/format';

/** Groups of places by total trade in dollars. */
export const SIZE_BANDS = [
  { title: 'No entry', includes: (total) => total === 0 },
  { title: 'Under $1K', includes: (total) => total > 0 && total < 1e3 },
  { title: '$1K to $10K', includes: (total) => total >= 1e3 && total < 1e4 },
  { title: '$10K to $100K', includes: (total) => total >= 1e4 && total < 1e5 },
  { title: '$100K to $1M', includes: (total) => total >= 1e5 && total < 1e6 },
];

/** Places the portal lists as barely traded that did not pass the check, and why. */
export const LEFT_OUT = [
  {
    title: 'Antigua and Barbuda, Botswana, French Southern Territories',
    reason:
      'The portal’s “barely trade” page lists them under $1M, but its full register shows $1.3M, $1.1M and $1.4M.',
  },
  {
    title: 'Democratic Republic of the Congo',
    reason:
      'The portal marks it as having no records. In fact $867K sits under its old name, Zaire, nearly all of it exports in 2011. After 2011 the register has a single “Congo” entry and does not say which Congo it means, so a total for this country cannot be given.',
  },
  {
    title: 'Neutral Zone',
    reason: 'Listed by the portal as a partner, but it is a customs label, not a country. It holds $25K.',
  },
];

const SOUTH_SUDAN = 'SS';
/** Guadeloupe, Martinique, Réunion and French Guiana. */
const FRENCH_REGIONS = ['GP', 'MQ', 'RE', 'GF'];

/** When the trade was recorded, or why there is none. */
function describeYears({ iso2, largestYear, largestYearTotal, yearsRecorded }) {
  if (yearsRecorded === 1) return `All of it was recorded in ${largestYear}.`;
  if (yearsRecorded) {
    return `Recorded in ${yearsRecorded} of the 15 years. The largest was ${largestYear}, at ${formatAmount(largestYearTotal)}.`;
  }
  if (iso2 === SOUTH_SUDAN) {
    return 'Independent since July 2011. Any trade may be filed under Sudan, which has entries every year.';
  }
  return 'No import or export is filed under this name from 2011 to 2025.';
}

/** The sentences on a place's card: when it traded, and anything unusual about its figures. */
export function describePlace(place) {
  const { iso2, portalTotal, added2026, uninhabited } = place;
  const sentences = [describeYears(place)];
  if (FRENCH_REGIONS.includes(iso2)) {
    sentences.push('It is part of France, and later trade may be filed there.');
  }
  if (portalTotal !== undefined) {
    sentences.push(
      portalTotal
        ? `The portal’s own page shows ${formatAmount(portalTotal)}.`
        : 'The portal’s own page leaves it out.',
    );
  }
  if (added2026) {
    sentences.push(
      `Another ${formatAmount(added2026)} came in the first months of 2026, which takes it past $1M.`,
    );
  }
  if (uninhabited) {
    sentences.push('Nobody lives there, so the entry may be a coding mistake at customs.');
  }
  return sentences.join(' ');
}
