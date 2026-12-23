import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loadJson, useJsonFile } from '../hooks/useJsonFile';
import { METRICS } from '../lib/constants';
import {
  decodeChapterFile,
  decodeCountryFile,
  decodePartnerHeadingValues,
  decodePartnerHeadingWeights,
  decodeYearRow,
} from '../lib/decode';
import { isArabic } from '../i18n';
import { createGoodsCatalog } from '../lib/goods';
import {
  localizeBarelyTraded,
  localizeCountries,
  localizeGoods,
  localizeMapShapes,
} from '../lib/names';
import { isInside } from '../lib/records';
import { useExplorer } from './ExplorerContext';

const CustomsDataContext = createContext(null);

const NO_LINES = [];

/** Copies the owner's fields (such as countryId) onto each of its yearly records. */
const toYearRecords = (owners, fieldsOf) =>
  owners.flatMap((owner) =>
    owner.years.map((row) => ({ ...fieldsOf(owner), ...decodeYearRow(row) })),
  );

const sumAllYears = (records) =>
  records.reduce((total, { imports, exports }) => total + imports + exports, 0);

function prepareCoreData([meta, rawCountries, rawChapters, rawHeadings, rawShapes, rawPlaces, names]) {
  const countries = localizeCountries(rawCountries);
  const chapters = localizeGoods(rawChapters, names?.chapters);
  const headings = localizeGoods(rawHeadings, names?.headings);
  return {
    flagSprite: meta.flagSprite,
    registerFiles: meta.registerFiles,
    countries,
    countryById: new Map(countries.map((country) => [country.id, country])),
    countryByIso2: new Map(countries.map((country) => [country.iso2, country])),
    chapters,
    headings: headings.map((heading) => ({
      ...heading,
      allTimeTotal: sumAllYears(heading.years.map(decodeYearRow)),
    })),
    mapShapes: localizeMapShapes(rawShapes),
    barelyTraded: localizeBarelyTraded(rawPlaces),
    /** Lebanon's totals: one record per year. */
    yearRecords: meta.yearTotals.map(decodeYearRow),
    /** country x year, from 2011 */
    countryRecords: toYearRecords(countries, ({ id }) => ({ countryId: id })),
    /** HS4 heading x year, from 2011 */
    headingRecords: toYearRecords(headings, ({ code }) => ({ hsCode: code })),
  };
}

const CORE_FILES = [
  'meta.json',
  'countries.json',
  'chapters.json',
  'headings.json',
  'map-shapes.json',
  'barely-traded.json',
  // Arabic names of chapters and headings, only on Arabic pages
  ...(isArabic ? ['ar/goods-names.json'] : []),
];

export function CustomsDataProvider({ children }) {
  const [core, setCore] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all(CORE_FILES.map((file) => loadJson(file)))
      .then((files) => setCore(prepareCoreData(files)))
      .catch(setError);
  }, []);

  // HS8 names and totals are large, so they load once the first screen is there.
  const tariffLines = useJsonFile(core ? 'tariff-lines.json' : null);

  const value = useMemo(() => {
    if (!core) return { isReady: false, error };
    return {
      ...core,
      isReady: true,
      error: null,
      tariffLines: tariffLines ?? NO_LINES,
      /** HS8 line x year, from 2016. Null while loading. */
      lineRecords: tariffLines && toYearRecords(tariffLines, ({ code }) => ({ hsCode: code })),
      goods: createGoodsCatalog({ ...core, tariffLines: tariffLines ?? NO_LINES }),
    };
  }, [core, tariffLines, error]);

  return <CustomsDataContext value={value}>{children}</CustomsDataContext>;
}

export const useCustomsData = () => useContext(CustomsDataContext);

/** country x HS4 heading x year, from 2016. Null while loading. Always in dollars. */
export const usePartnerHeadingValues = () =>
  useJsonFile('partner-headings-value.json', decodePartnerHeadingValues);

/** The same records in the current metric: dollars, or kilograms once someone asks for weights. */
export function usePartnerHeadings() {
  const { metric } = useExplorer().filters;
  const isWeight = metric === METRICS.WEIGHT;
  const values = usePartnerHeadingValues();
  const weights = useJsonFile(
    isWeight ? 'partner-headings-weight.json' : null,
    decodePartnerHeadingWeights,
  );
  return isWeight ? weights : values;
}

/** Every record of a good at any HS level: HS8 line x country x year. Null while loading. */
export function useGoodRegister(hsCode) {
  const { registerFiles } = useCustomsData();
  const file = hsCode && registerFiles.byChapter[hsCode.slice(0, 2)];
  const records = useJsonFile(file ? `register/by-chapter/${file}.json` : null, decodeChapterFile);
  return useMemo(() => {
    if (!hsCode || !file) return NO_LINES;
    return records && records.filter(isInside(hsCode));
  }, [records, hsCode, file]);
}

/** Every record of a country: HS8 line x year. Null while loading. */
export function useCountryRegister(countryId) {
  const { registerFiles } = useCustomsData();
  const file = countryId != null && registerFiles.byCountry[countryId];
  const records = useJsonFile(file ? `register/by-country/${file}.json` : null, decodeCountryFile);
  return useMemo(() => {
    if (countryId == null || !file) return NO_LINES;
    return records && records.filter((record) => record.countryId === countryId);
  }, [records, countryId, file]);
}

/** The whole register joined up, once every chapter file has arrived. */
let fullRegister = null;

/**
 * Every record of every good: HS8 line x country x year, from 2016. About 5 MB, so it loads only
 * when `isWanted` turns true. Null until then and while loading.
 */
export function useFullRegister(isWanted) {
  const { registerFiles } = useCustomsData();
  const [, setLoaded] = useState(null);

  useEffect(() => {
    if (!isWanted || fullRegister) return undefined;
    let isMounted = true;
    const files = [...new Set(Object.values(registerFiles.byChapter))];
    Promise.all(files.map((file) => loadJson(`register/by-chapter/${file}.json`, decodeChapterFile)))
      .then((parts) => {
        fullRegister ??= parts.flat();
        if (isMounted) setLoaded(fullRegister);
      })
      .catch((error) => console.error(error));
    return () => {
      isMounted = false;
    };
  }, [isWanted, registerFiles]);

  return isWanted ? fullRegister : null;
}
