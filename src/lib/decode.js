/**
 * The large JSON files store rows as plain arrays to stay small.
 * These functions turn them into named records. See public/data/README.md for the file formats.
 */
import { FIRST_DETAILED_YEAR } from './constants';

/** Row in countries.json, headings.json and tariff-lines.json: [year, imports, exports, importsKg, exportsKg] */
export const decodeYearRow = ([year, imports, exports, importsKg = 0, exportsKg = 0]) => ({
  year,
  imports,
  exports,
  importsKg,
  exportsKg,
});

/** Splits [id, a, b, c, a, b, c, ...] into the id and groups of `size` numbers. */
function splitPackedRow([id, ...numbers], size) {
  const groups = [];
  for (let i = 0; i < numbers.length; i += size) groups.push(numbers.slice(i, i + size));
  return { id, groups };
}

/** One year of the full register: [year - 2016, imports, exports, importsKg, exportsKg] */
const decodeRegisterYear = ([yearOffset, imports, exports, importsKg, exportsKg]) => ({
  year: FIRST_DETAILED_YEAR + yearOffset,
  imports,
  exports,
  importsKg,
  exportsKg,
});

/** register/by-chapter/*.json: [[hsCode, [[countryId, ...years], ...]], ...] */
export const decodeChapterFile = (file) =>
  file.flatMap(([hsCode, countryRows]) =>
    countryRows.flatMap((row) => {
      const { id: countryId, groups } = splitPackedRow(row, 5);
      return groups.map((group) => ({ hsCode, countryId, ...decodeRegisterYear(group) }));
    }),
  );

/** register/by-country/*.json: [[countryId, [[hsCode, ...years], ...]], ...] */
export const decodeCountryFile = (file) =>
  file.flatMap(([countryId, goodRows]) =>
    goodRows.flatMap((row) => {
      const { id: hsCode, groups } = splitPackedRow(row, 5);
      return groups.map((group) => ({ hsCode, countryId, ...decodeRegisterYear(group) }));
    }),
  );

/** partner-headings-*.json: [[hsCode, [[countryId, year - 2016, imports, exports, ...], ...]], ...] */
function decodePartnerHeadings(file, toAmounts) {
  return file.flatMap(([hsCode, countryRows]) =>
    countryRows.flatMap((row) => {
      const { id: countryId, groups } = splitPackedRow(row, 3);
      return groups.map(([yearOffset, imports, exports]) => ({
        hsCode,
        countryId,
        year: FIRST_DETAILED_YEAR + yearOffset,
        ...toAmounts(imports, exports),
      }));
    }),
  );
}

export const decodePartnerHeadingValues = (file) =>
  decodePartnerHeadings(file, (imports, exports) => ({ imports, exports }));

export const decodePartnerHeadingWeights = (file) =>
  decodePartnerHeadings(file, (importsKg, exportsKg) => ({ importsKg, exportsKg }));
