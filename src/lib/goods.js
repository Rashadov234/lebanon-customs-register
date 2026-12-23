import { isArabic, t } from '../i18n';
import { GOOD_KINDS } from './constants';
import { formatHsCode } from './format';

/** The kind of goods (food, fuels, ...) that a code belongs to. */
export const kindOfGood = (hsCode) =>
  GOOD_KINDS.find((kind) => Number(hsCode.slice(0, 2)) <= kind.lastChapter);

/** Codes that contain this one: "87032310" -> ["87", "8703", "870323"] */
export function parentCodes(hsCode) {
  const parents = [];
  for (let length = 2; length < hsCode.length; length += 2) parents.push(hsCode.slice(0, length));
  return parents;
}

/** Tariff names that mean nothing on their own, such as "Other" or "Of cotton". */
const NEEDS_CONTEXT =
  /^(other|used|new|of |for |with|in |not |having|weigh|contain|exceed|more|less|un)/i;

/** Removes customs notes and bracketed numbers from a tariff name. */
const cleanTariffName = (name = '') =>
  name
    .replace(/\(see complement[^)]*\)/gi, '')
    .replace(/\(\d+\)/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+,/g, ',')
    .trim();

/** The register names HS8 lines only. A subheading takes the name of its first, or its "00", line. */
function nameSubheadings(tariffLines) {
  const names = new Map();
  for (const { code, name } of tariffLines) {
    const subheading = code.slice(0, 6);
    if (!names.get(subheading) || code.endsWith('00')) {
      names.set(subheading, name || names.get(subheading));
    }
  }
  return names;
}

/** Looks up the names of goods at every HS level. `tariffLines` may still be empty while loading. */
export function createGoodsCatalog({ chapters, headings, tariffLines }) {
  const chapterByCode = new Map(chapters.map((chapter) => [chapter.code, chapter]));
  const headingByCode = new Map(headings.map((heading) => [heading.code, heading]));
  const subheadingNames = nameSubheadings(tariffLines);
  const tariffLineNames = new Map(tariffLines.map((line) => [line.code, line.name]));

  const headingNameOf = (hsCode) => headingByCode.get(hsCode.slice(0, 4))?.name ?? '';
  // HS6 and HS8 names exist only in English, so their heading prefix stays in English too
  const englishHeadingOf = (hsCode) => {
    const heading = headingByCode.get(hsCode.slice(0, 4));
    return heading?.englishName ?? heading?.name ?? '';
  };

  /** HS6 and HS8 names start with their heading when they are vague: "Cars: other, used" */
  function detailedName(hsCode) {
    const names = hsCode.length === 6 ? subheadingNames : tariffLineNames;
    const ownName = cleanTariffName(names.get(hsCode));
    if (!ownName) return headingNameOf(hsCode);
    if (!NEEDS_CONTEXT.test(ownName) && ownName.length >= 9) return ownName;
    return `${englishHeadingOf(hsCode)}: ${ownName[0].toLowerCase()}${ownName.slice(1)}`;
  }

  /** Name without a code. */
  function plainName(hsCode) {
    if (hsCode.length === 2) {
      return chapterByCode.get(hsCode)?.name ?? t('common.chapter', { code: hsCode });
    }
    if (hsCode.length === 4) {
      return headingByCode.get(hsCode)?.name || t('common.hsCode', { code: formatHsCode(hsCode) });
    }
    return detailedName(hsCode);
  }

  /** Name for display. HS6 and HS8 names carry their code, because many of them look alike. */
  const nameOf = (hsCode) =>
    hsCode.length > 4 ? `${detailedName(hsCode)} (${formatHsCode(hsCode)})` : plainName(hsCode);

  /** Shorter name for buttons and tight spaces: "Cars (8703.23)" */
  const shortNameOf = (hsCode) =>
    hsCode.length > 4
      ? `${headingNameOf(hsCode) || 'HS'} (${formatHsCode(hsCode)})`
      : plainName(hsCode);

  /** Short name that always shows the code, for filled-in search boxes. */
  const labelOf = (hsCode) =>
    hsCode.length > 4 ? shortNameOf(hsCode) : `${plainName(hsCode)} (${formatHsCode(hsCode)})`;

  /** The official customs description, when it says more than the name. English only. */
  function descriptionOf(hsCode) {
    if (isArabic) return null;
    const source = hsCode.length === 2 ? chapterByCode : headingByCode;
    const description = source.get(hsCode)?.description;
    return description && description !== plainName(hsCode) ? description : null;
  }

  /** The English name of a chapter or heading, so that searches in English work in Arabic too. */
  function englishNameOf(hsCode) {
    const source = hsCode.length === 2 ? chapterByCode : headingByCode;
    return source.get(hsCode)?.englishName ?? '';
  }

  return {
    plainName,
    nameOf,
    shortNameOf,
    labelOf,
    descriptionOf,
    englishNameOf,
    subheadingNames,
  };
}
