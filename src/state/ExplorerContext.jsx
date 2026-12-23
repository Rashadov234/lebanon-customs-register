/**
 * What the visitor is looking at. Only choices that several parts of the app share live here;
 * everything else is local state in the component that uses it.
 */
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { navigateTo, PAGES, SECTIONS } from '../hooks/useHashRoute';
import {
  DEEPEST_HS_LEVEL,
  DIRECTIONS,
  FIRST_DETAILED_YEAR,
  METRICS,
} from '../lib/constants';

const ExplorerContext = createContext(null);

/** What each row of the register table stands for, besides an HS level (2, 4, 6 or 8). */
export const REGISTER_VIEWS = { PARTNERS: 'partners', YEARS: 'years' };

const INITIAL_REGISTER = {
  countryId: null,
  hsCode: null,
  view: 4,
  sortBy: 'imports',
  sortDescending: true,
  page: 0,
  // phones start with cards: the table is wider than their screen
  layout: window.matchMedia('(max-width: 640px)').matches ? 'cards' : 'table',
};

/** The most useful register view when arriving from a country, a good, or both. */
function registerViewFor({ countryId, hsCode }) {
  if (countryId != null && hsCode) return REGISTER_VIEWS.YEARS;
  if (!hsCode) return DEEPEST_HS_LEVEL;
  return hsCode.length < DEEPEST_HS_LEVEL ? hsCode.length + 2 : REGISTER_VIEWS.PARTNERS;
}

export function ExplorerProvider({ children }) {
  const [filters, setFilters] = useState({
    direction: DIRECTIONS.IMPORTS,
    metric: METRICS.VALUE,
    year: null,
  });
  const [mapSelection, setMapSelection] = useState({ countryId: null, hsCode: null });
  const [register, setRegister] = useState(INITIAL_REGISTER);
  const [trend, setTrend] = useState({ countryId: null, hsCode: null });
  /** Contents of the side panel: a country, a good, or a good with a country. Null when closed. */
  const [detail, setDetail] = useState(null);

  const setDirection = useCallback(
    (direction) => setFilters((current) => ({ ...current, direction })),
    [],
  );
  const setYear = useCallback((year) => setFilters((current) => ({ ...current, year })), []);
  const toggleYear = useCallback(
    (year) => setFilters((current) => ({ ...current, year: current.year === year ? null : year })),
    [],
  );
  const setMetric = useCallback(
    (metric) =>
      setFilters((current) => {
        const hasNoWeights = metric === METRICS.WEIGHT && current.year < FIRST_DETAILED_YEAR;
        return { ...current, metric, year: hasNoWeights ? null : current.year };
      }),
    [],
  );

  const updateRegister = useCallback(
    (changes) => setRegister((current) => ({ ...current, page: 0, ...changes })),
    [],
  );
  const openDetail = useCallback(
    ({ countryId = null, hsCode = null }) => setDetail({ countryId, hsCode }),
    [],
  );
  const closeDetail = useCallback(() => setDetail(null), []);

  const openInRegister = useCallback(
    ({ countryId = null, hsCode = null }) => {
      const view = registerViewFor({ countryId, hsCode });
      updateRegister({
        countryId,
        hsCode,
        view,
        sortBy: view === REGISTER_VIEWS.YEARS ? 'name' : 'imports',
        sortDescending: true,
      });
      navigateTo(PAGES.REGISTER);
    },
    [updateRegister],
  );
  const traceTrend = useCallback(({ countryId = null, hsCode = null }) => {
    setTrend({ countryId, hsCode });
    navigateTo(PAGES.TREND);
  }, []);
  const showOnMap = useCallback((hsCode) => {
    setMapSelection({ countryId: null, hsCode });
    setDetail(null);
    navigateTo(SECTIONS.MAP);
  }, []);

  const value = useMemo(
    () => ({
      filters,
      setDirection,
      setMetric,
      setYear,
      toggleYear,
      mapSelection,
      setMapSelection,
      register,
      updateRegister,
      trend,
      setTrend,
      detail,
      openDetail,
      closeDetail,
      openInRegister,
      traceTrend,
      showOnMap,
    }),
    [
      filters,
      setDirection,
      setMetric,
      setYear,
      toggleYear,
      mapSelection,
      register,
      updateRegister,
      trend,
      detail,
      openDetail,
      closeDetail,
      openInRegister,
      traceTrend,
      showOnMap,
    ],
  );
  return <ExplorerContext value={value}>{children}</ExplorerContext>;
}

export const useExplorer = () => useContext(ExplorerContext);
