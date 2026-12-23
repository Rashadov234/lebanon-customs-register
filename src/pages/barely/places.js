import notes from '../../data/barely-traded-notes.json';
import { isArabic, locale, t } from '../../i18n';
import { FIRST_YEAR, LAST_FULL_YEAR, PARTIAL_YEAR } from '../../lib/constants';
import { formatAmount } from '../../lib/format';

/**
 * Groups of places by total trade in dollars, from `min` up to but not including `max`.
 * A `max` of 0 means no trade at all.
 */
export const SIZE_BANDS = notes.sizeBands.map(({ title, titleAr, min, max }) => ({
  title: isArabic ? titleAr : title,
  includes: (total) => (max === 0 ? total === 0 : total > 0 && total >= min && total < max),
}));

/** Places the portal lists as barely traded that did not pass the check, and why. */
export const LEFT_OUT = notes.leftOut.map(({ title, reason, titleAr, reasonAr }) => ({
  title: isArabic ? titleAr : title,
  reason: isArabic ? reasonAr : reason,
}));

const YEAR_COUNT = LAST_FULL_YEAR - FIRST_YEAR + 1;

/** A note kept in both languages: { en, ar }. */
const inLocale = (note) => note?.[locale] ?? note?.en;

/** When the trade was recorded, or why there is none. */
function describeYears({ iso2, largestYear, largestYearTotal, yearsRecorded }) {
  if (yearsRecorded === 1) return t('barely.allIn', { year: largestYear });
  if (yearsRecorded) {
    return t('barely.recordedIn', {
      count: yearsRecorded,
      total: YEAR_COUNT,
      year: largestYear,
      amount: formatAmount(largestYearTotal),
    });
  }
  return (
    inLocale(notes.noEntryReasons[iso2]) ??
    t('barely.noEntry', { from: FIRST_YEAR, to: LAST_FULL_YEAR })
  );
}

/** The sentences on a place's card: when it traded, and anything unusual about its figures. */
export function describePlace(place) {
  const { iso2, portalTotal, added2026, uninhabited } = place;
  const sentences = [describeYears(place)];
  const extraNote = inLocale(notes.extraNotes[iso2]);
  if (extraNote) sentences.push(extraNote);
  if (portalTotal !== undefined) {
    sentences.push(
      portalTotal
        ? t('barely.portalShows', { amount: formatAmount(portalTotal) })
        : t('barely.portalLeavesOut'),
    );
  }
  if (added2026) {
    sentences.push(t('barely.added', { amount: formatAmount(added2026), year: PARTIAL_YEAR }));
  }
  if (uninhabited) sentences.push(t('barely.uninhabited'));
  return sentences.join(' ');
}
