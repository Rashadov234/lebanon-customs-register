/** Totals that several components need, read from whichever dataset covers them. */
import { useMemo } from 'react';
import {
  useCountryRegister,
  useCustomsData,
  useGoodRegister,
  usePartnerHeadings,
} from '../state/CustomsDataContext';
import { useExplorer } from '../state/ExplorerContext';
import {
  countryIdOf,
  hsCodeAtLevel,
  isInside,
  rankTotals,
  totalsByYear,
} from '../lib/records';

/**
 * Partners ranked by trade: overall, or in one good.
 * Returns [{ key: countryId, total }], or null while loading.
 */
export function usePartnerTotals(hsCode = null) {
  const { filters } = useExplorer();
  const { countryRecords, countryById } = useCustomsData();
  const isDeep = hsCode?.length > 4;
  const partnerHeadings = usePartnerHeadings();
  const goodRegister = useGoodRegister(isDeep ? hsCode : null);

  return useMemo(() => {
    if (!hsCode) return rankTotals(countryRecords, countryIdOf, filters);
    const records = isDeep ? goodRegister : partnerHeadings?.filter(isInside(hsCode));
    if (!records) return null;
    const known = records.filter(({ countryId }) => countryById.has(countryId));
    return rankTotals(known, countryIdOf, filters, true);
  }, [hsCode, isDeep, filters, countryRecords, countryById, partnerHeadings, goodRegister]);
}

/** Goods a country trades, grouped at an HS level. Null while loading. */
export function useCountryGoods(countryId, level) {
  const { filters } = useExplorer();
  const isDeep = level > 4;
  const partnerHeadings = usePartnerHeadings();
  const countryRegister = useCountryRegister(isDeep ? countryId : null);

  return useMemo(() => {
    const records = isDeep
      ? countryRegister
      : partnerHeadings?.filter((record) => record.countryId === countryId);
    return records ? rankTotals(records, hsCodeAtLevel(level), filters, true) : null;
  }, [countryId, level, isDeep, filters, partnerHeadings, countryRegister]);
}

/** HS2 chapters ranked by trade. */
export function useChapterTotals() {
  const { filters } = useExplorer();
  const { headingRecords } = useCustomsData();
  return useMemo(
    () => rankTotals(headingRecords, hsCodeAtLevel(2), filters),
    [headingRecords, filters],
  );
}

/** What a good contains, one HS level down. Null while loading. */
export function useGoodContents(hsCode) {
  const { filters } = useExplorer();
  const { headingRecords, lineRecords } = useCustomsData();
  return useMemo(() => {
    const isDetailed = hsCode.length >= 4;
    const records = isDetailed ? lineRecords : headingRecords;
    if (!records) return null;
    const contents = records.filter(isInside(hsCode));
    return rankTotals(contents, hsCodeAtLevel(hsCode.length + 2), filters, isDetailed);
  }, [hsCode, filters, headingRecords, lineRecords]);
}

/** Yearly records of all trade, one country, one good, or one good with one country. Null while loading. */
export function useYearRecords({ countryId = null, hsCode = null }) {
  const { yearRecords, countryRecords, headingRecords, lineRecords } = useCustomsData();
  const isPair = countryId != null && hsCode != null;
  const countryRegister = useCountryRegister(isPair ? countryId : null);

  return useMemo(() => {
    if (isPair) {
      return countryRegister && totalsByYear(countryRegister.filter(isInside(hsCode)));
    }
    if (countryId != null) {
      return countryRecords.filter((record) => record.countryId === countryId);
    }
    if (hsCode) {
      const records = hsCode.length > 4 ? lineRecords : headingRecords;
      return records && totalsByYear(records.filter(isInside(hsCode)));
    }
    return yearRecords;
  }, [
    isPair,
    countryId,
    hsCode,
    yearRecords,
    countryRecords,
    headingRecords,
    lineRecords,
    countryRegister,
  ]);
}
