/** Years covered by the register. */
export const FIRST_YEAR = 2011;
/** Weights, HS6/HS8 lines and "which partner bought which good" only exist from this year on. */
export const FIRST_DETAILED_YEAR = 2016;
/** The last year in the data. It is not complete yet. */
export const PARTIAL_YEAR = 2026;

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
export const NOT_A_COUNTRY = 'Not a country';

export const REGION_COLORS = {
  Europe: '#0c9fc1',
  Asia: '#f59e0b',
  'Middle East & N. Africa': '#9a89cf',
  'North America': '#57b384',
  'Latin America': '#c25b5b',
  'Sub-Saharan Africa': '#4a6fb5',
  'Oceania & Antarctica': '#1e3a5f',
  [NOT_A_COUNTRY]: '#b8c2ce',
};

/** The 97 HS2 chapters grouped into six kinds of goods. `lastChapter` is inclusive. */
export const GOOD_KINDS = [
  { name: 'Food & drink', color: '#57b384', lastChapter: 24 },
  { name: 'Fuels & minerals', color: '#f59e0b', lastChapter: 27 },
  { name: 'Chemicals, medicines, plastics', color: '#9a89cf', lastChapter: 40 },
  { name: 'Textiles, wood, paper', color: '#c25b5b', lastChapter: 67 },
  { name: 'Metals, stone, gems', color: '#4a6fb5', lastChapter: 83 },
  { name: 'Machines, vehicles, other', color: '#0c9fc1', lastChapter: 99 },
];

/** HS codes get two digits longer at each level: chapter, heading, subheading, tariff line. */
export const HS_LEVELS = [2, 4, 6, 8];
export const DEEPEST_HS_LEVEL = 8;
