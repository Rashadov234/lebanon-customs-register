/**
 * Names in the page's language. In English the data's own names are used. In Arabic:
 * - countries and places take the name the browser knows for their two-letter code,
 * - register lines without such a code, and a few map places, come from src/data/place-names-ar.json,
 * - HS2 chapters and HS4 headings come from public/data/ar/goods-names.json,
 * - HS6 and HS8 lines keep their English name.
 */
import barelyNotes from '../data/barely-traded-notes.json';
import placeNamesAr from '../data/place-names-ar.json';
import { isArabic } from '../i18n';
import { regionName } from './constants';

const arabicRegions = isArabic ? new Intl.DisplayNames(['ar'], { type: 'region' }) : null;

/** The browser's Arabic name for a two-letter code, or null when it has none. */
function arabicNameOfCode(iso2) {
  if (!arabicRegions || !/^[A-Z]{2}$/.test(iso2 ?? '')) return null;
  try {
    const name = arabicRegions.of(iso2);
    return name && name !== iso2 ? name : null;
  } catch {
    return null;
  }
}

/** A partner or place name: { iso2, name } with the English name. */
export function placeName({ iso2, name }) {
  if (!isArabic) return name;
  return (
    placeNamesAr.byCode[iso2] ?? placeNamesAr.byName[name] ?? arabicNameOfCode(iso2) ?? name
  );
}

/** Partners with their name and region in the page's language. The English name stays as well. */
export const localizeCountries = (countries) =>
  countries.map((country) => ({
    ...country,
    englishName: country.name,
    name: placeName(country),
    region: regionName(country.region),
  }));

export const localizeMapShapes = (shapes) =>
  shapes.map((shape) => ({ ...shape, name: placeName(shape) }));

/** "Barely any trade" places with their name and status in the page's language. */
export const localizeBarelyTraded = (places) =>
  places.map((place) => ({
    ...place,
    name: placeName(place),
    status: isArabic ? (barelyNotes.statusesAr[place.status] ?? place.status) : place.status,
  }));

/**
 * Chapters or headings with their name in the page's language. `arabicNames` maps a code to its
 * Arabic name. The English name stays, so that searches in either language find them.
 */
export const localizeGoods = (goods, arabicNames) =>
  goods.map((good) => ({
    ...good,
    englishName: good.name,
    name: (isArabic && arabicNames?.[good.code]) || good.name,
  }));
