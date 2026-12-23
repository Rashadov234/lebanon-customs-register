/*
 * Facts about the data live in src/data/*.json. This file reads them, in the page's language, and
 * adds the settings of the interface itself: directions, metrics and colours.
 */
import dataset from '../data/dataset.json';
import goodKinds from '../data/good-kinds.json';
import regions from '../data/regions.json';
import { isArabic, t } from '../i18n';

/** Years covered by the register. */
export const FIRST_YEAR = dataset.firstYear;
/** Weights, HS6/HS8 lines and "which partner bought which good" only exist from this year on. */
export const FIRST_DETAILED_YEAR = dataset.firstDetailedYear;
/** The last year in the data. It is not complete yet. */
export const PARTIAL_YEAR = dataset.partialYear;
/** The last complete year. */
export const LAST_FULL_YEAR = PARTIAL_YEAR - 1;

export const DIRECTIONS = { IMPORTS: 'imports', EXPORTS: 'exports', BOTH: 'both' };
export const METRICS = { VALUE: 'value', WEIGHT: 'weight' };
export const DIRECTION_OPTIONS = Object.values(DIRECTIONS).map((direction) => ({
  value: direction,
  label: t(`direction.${direction}.option`),
}));
export const METRIC_OPTIONS = Object.values(METRICS).map((metric) => ({
  value: metric,
  label: t(`metric.${metric}`),
}));

export const COLORS = {
  imports: '#0c9fc1',
  exports: '#57b384',
  both: '#1e3a5f',
  ink: '#1e3a5f',
  amber: '#f59e0b',
  neutral: '#b8c2ce',
  faded: '#dfe6ec',
};

/** A name in the page's language, from a JSON entry with `name` and `nameAr`. */
const localName = ({ name, nameAr }) => (isArabic ? nameAr : name);

/** Region names in the page's language, by their English name in countries.json. */
const REGION_NAMES = new Map(regions.map((region) => [region.name, localName(region)]));
export const regionName = (englishName) => REGION_NAMES.get(englishName) ?? englishName;

/** Not every register line is a country: ship stores and free zones use this region. */
export const NOT_A_COUNTRY = regionName(dataset.notACountryRegion);

export const REGION_COLORS = Object.fromEntries(
  regions.map((region) => [localName(region), region.color]),
);

/** The 97 HS2 chapters grouped into six kinds of goods. `lastChapter` is inclusive. */
export const GOOD_KINDS = goodKinds.map((kind) => ({ ...kind, name: localName(kind) }));

/** HS codes get two digits longer at each level: chapter, heading, subheading, tariff line. */
export const HS_LEVELS = [2, 4, 6, 8];
export const DEEPEST_HS_LEVEL = 8;
