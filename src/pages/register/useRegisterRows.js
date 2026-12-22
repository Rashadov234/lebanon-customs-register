import { useMemo } from 'react';
import { useYearRecords } from '../../hooks/useTradeTotals';
import { FIRST_DETAILED_YEAR } from '../../lib/constants';
import {
  countryIdOf,
  groupAmounts,
  hsCodeAtLevel,
  isInside,
  recordsInYear,
} from '../../lib/records';
import {
  useCountryRegister,
  useCustomsData,
  useGoodRegister,
} from '../../state/CustomsDataContext';
import { REGISTER_VIEWS, useExplorer } from '../../state/ExplorerContext';
import { showsGoods } from './registerRows';

const NO_ROWS = [];
const yearOf = (record) => record.year;

/**
 * Rows for the register's current view and filters.
 * `isDetailed` is true when the figures only exist from 2016. `rows` is null while loading.
 */
export function useRegisterRows() {
  const { countryRecords, headingRecords, lineRecords, countryById } = useCustomsData();
  const { filters, register } = useExplorer();
  const { countryId, hsCode, view } = register;

  const hasCountry = countryId != null;
  const isGoodsView = showsGoods(view);
  const isPartnersView = view === REGISTER_VIEWS.PARTNERS;
  const isDeepCode = hsCode?.length > 4;
  const isDetailed = Boolean(
    (hasCountry && (isGoodsView || hsCode)) ||
      (isPartnersView && hsCode) ||
      view > 4 ||
      isDeepCode,
  );

  const countryRegister = useCountryRegister(isGoodsView ? countryId : null);
  const goodRegister = useGoodRegister(isPartnersView ? hsCode : null);
  const yearRecords = useYearRecords(register);

  const rows = useMemo(() => {
    /** Picks the smallest dataset that has the detail this view needs. */
    function selectRecords() {
      if (isGoodsView) {
        if (hasCountry) return countryRegister;
        return view > 4 || isDeepCode ? lineRecords : headingRecords;
      }
      if (isPartnersView) return hsCode ? goodRegister : countryRecords;
      return yearRecords;
    }

    if (isDetailed && filters.year && filters.year < FIRST_DETAILED_YEAR) return NO_ROWS;
    let records = selectRecords();
    if (!records) return null;

    records = recordsInYear(records, filters.year);
    if (isGoodsView && hsCode) records = records.filter(isInside(hsCode));
    if (isPartnersView) {
      records = records.filter(
        (record) =>
          countryById.has(record.countryId) && (!hasCountry || record.countryId === countryId),
      );
    }

    let keyOf = yearOf;
    if (isGoodsView) keyOf = hsCodeAtLevel(view);
    if (isPartnersView) keyOf = countryIdOf;
    const groups = groupAmounts(records, keyOf);
    const isEmpty = ({ imports, exports, importsKg, exportsKg }) =>
      !imports && !exports && !importsKg && !exportsKg;
    return groups.filter((group) => !isEmpty(group));
  }, [
    view,
    isGoodsView,
    isPartnersView,
    isDeepCode,
    isDetailed,
    hasCountry,
    countryId,
    hsCode,
    filters.year,
    countryById,
    countryRecords,
    headingRecords,
    lineRecords,
    countryRegister,
    goodRegister,
    yearRecords,
  ]);

  return { rows, isDetailed };
}
