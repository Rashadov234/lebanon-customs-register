/*
 * Facts about the data live in src/data/*.json. This file reads them and adds the settings of the
 * interface itself: directions, metrics, colours and wording.
 */
import dataset from '../data/dataset.json';
import goodKinds from '../data/good-kinds.json';
import regions from '../data/regions.json';

export const DATA_SOURCE = dataset.source;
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
export const DIRECTION_OPTIONS = [
  { value: DIRECTIONS.IMPORTS, label: 'Imports' },
  { value: DIRECTIONS.EXPORTS, label: 'Exports' },
  { value: DIRECTIONS.BOTH, label: 'Both' },
];
export const METRIC_OPTIONS = [
  { value: METRICS.VALUE, label: 'Value' },
  { value: METRICS.WEIGHT, label: 'Weight' },
];

export const COLORS = {
  imports: '#0c9fc1',
  exports: '#57b384',
  both: '#1e3a5f',
  ink: '#1e3a5f',
  amber: '#f59e0b',
  neutral: '#b8c2ce',
  faded: '#dfe6ec',
};

/** Words used in headings and labels for each trade direction. */
export const DIRECTION_TEXT = {
  imports: {
    title: 'Imports',
    partnersHeading: 'Bought from',
    goodsVerb: 'bought from',
    partnersNoun: 'suppliers',
    pastTense: 'imported',
    flowVerb: 'came in',
    preposition: 'from',
  },
  exports: {
    title: 'Exports',
    partnersHeading: 'Sold to',
    goodsVerb: 'sold to',
    partnersNoun: 'customers',
    pastTense: 'exported',
    flowVerb: 'went out',
    preposition: 'to',
  },
  both: {
    title: 'Imports + exports',
    partnersHeading: 'Traded with',
    goodsVerb: 'traded with',
    partnersNoun: 'partners',
    pastTense: 'traded',
    flowVerb: 'moved in and out',
    preposition: 'with',
  },
};

/** Not every register line is a country: ship stores and free zones use this region. */
export const NOT_A_COUNTRY = dataset.notACountryRegion;

export const REGION_COLORS = Object.fromEntries(regions.map(({ name, color }) => [name, color]));

/** The 97 HS2 chapters grouped into six kinds of goods. `lastChapter` is inclusive. */
export const GOOD_KINDS = goodKinds;

/** HS codes get two digits longer at each level: chapter, heading, subheading, tariff line. */
export const HS_LEVELS = [2, 4, 6, 8];
export const DEEPEST_HS_LEVEL = 8;
