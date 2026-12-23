import { useMemo } from 'react';
import { LoadingNote } from '../../components/LoadingNote';
import { PageHeader } from '../../components/PageHeader';
import { CountrySearch, GoodSearch } from '../../components/SearchBox';
import { SegmentedControl } from '../../components/SegmentedControl';
import { YearSelect } from '../../components/YearSelect';
import {
  FIRST_DETAILED_YEAR,
  FIRST_YEAR,
  HS_LEVELS,
  PARTIAL_YEAR,
} from '../../lib/constants';
import { formatList, formatNumber, formatYear } from '../../lib/format';
import { useCustomsData } from '../../state/CustomsDataContext';
import { REGISTER_VIEWS, useExplorer } from '../../state/ExplorerContext';
import { RegisterCards } from './RegisterCards';
import { RegisterTable } from './RegisterTable';
import { createRowNames, sortRows } from './registerRows';
import { useRegisterRows } from './useRegisterRows';
import './RegisterPage.css';
import { t } from '../../i18n';
import { useMediaQuery } from '../../hooks/useMediaQuery';

const VIEW_OPTIONS = [
  ...HS_LEVELS.map((level) => ({ value: level, label: `HS${level}` })),
  { value: REGISTER_VIEWS.PARTNERS, label: t('register.view.partners') },
  { value: REGISTER_VIEWS.YEARS, label: t('register.view.years') },
];
const LAYOUT_OPTIONS = [
  { value: 'cards', label: t('register.layout.cards') },
  { value: 'table', label: t('register.layout.table') },
];
const ROWS_PER_PAGE = { cards: 60, table: 100 };
/** Phones show fewer cards at a time, so that a page is not endless to scroll. */
const CARDS_ON_PHONES = 20;
const PHONE = '(max-width: 640px)';

/** "97 chapters, 1,215 headings, 5,123 subheadings and 5,886 tariff lines", counted from the data. */
function levelCounts({ headings, tariffLines, goods }) {
  const chapterCount = new Set(headings.map(({ code }) => code.slice(0, 2))).size;
  const counts = [
    t('register.count.chapters', { count: formatNumber(chapterCount) }),
    t('register.count.headings', { count: formatNumber(headings.length) }),
  ];
  if (tariffLines.length) {
    counts.push(
      t('register.count.subheadings', { count: formatNumber(goods.subheadingNames.size) }),
      t('register.count.lines', { count: formatNumber(tariffLines.length) }),
    );
  }
  return formatList(counts);
}

/** What the figures cover, for example "4,707 rows, 2016–2026. This detail starts in 2016." */
function coverageNote({ rowCount, isDetailed, year }) {
  const firstYear = isDetailed ? FIRST_DETAILED_YEAR : FIRST_YEAR;
  const isTooEarly = isDetailed && year && year < FIRST_DETAILED_YEAR;
  const showsOneYear = year && !isTooEarly;
  const period = showsOneYear ? formatYear(year) : `${firstYear}–${PARTIAL_YEAR}`;

  let explanation = t('register.weightsStart', { year: FIRST_DETAILED_YEAR });
  if (isTooEarly) {
    explanation = t('register.tooEarly', { year: FIRST_DETAILED_YEAR });
  } else if (isDetailed) {
    explanation = t('register.detailStarts', { year: FIRST_DETAILED_YEAR });
  }
  return t('register.coverage', { rows: formatNumber(rowCount), period, explanation });
}

function Pagination({ page, pageCount, onChange }) {
  if (pageCount < 2) return null;
  return (
    <div className="pagination">
      <button
        type="button"
        className="pill"
        disabled={page === 0}
        onClick={() => onChange(page - 1)}
      >
        {t('register.previous')}
      </button>
      <span>{t('register.pageOf', { page: page + 1, count: pageCount })}</span>
      <button
        type="button"
        className="pill"
        disabled={page === pageCount - 1}
        onClick={() => onChange(page + 1)}
      >
        {t('register.next')}
      </button>
    </div>
  );
}

/** "The full register": every record, at any HS level, by partner or by year. */
export function RegisterPage() {
  const data = useCustomsData();
  const { filters, setYear, register, updateRegister, openDetail } = useExplorer();
  const { countryId, hsCode, view, sortBy, sortDescending, layout } = register;
  const { rows, isDetailed } = useRegisterRows();

  const nameOfRow = useMemo(() => createRowNames(view, data), [view, data]);
  const sortedRows = useMemo(
    () => rows && sortRows(rows, { sortBy, sortDescending, nameOfRow }),
    [rows, sortBy, sortDescending, nameOfRow],
  );

  const isPhone = useMediaQuery(PHONE);
  const rowsPerPage = isPhone && layout === 'cards' ? CARDS_ON_PHONES : ROWS_PER_PAGE[layout];
  const pageCount = Math.max(1, Math.ceil((sortedRows?.length ?? 0) / rowsPerPage));
  const page = Math.min(register.page, pageCount - 1);
  const pageRows = sortedRows?.slice(page * rowsPerPage, (page + 1) * rowsPerPage);

  function changeView(nextView) {
    const isYears = nextView === REGISTER_VIEWS.YEARS;
    const sortsByLabel = sortBy === 'name' || sortBy === 'code';
    let sorting = {};
    if (isYears) sorting = { sortBy: 'name', sortDescending: true };
    else if (sortsByLabel) sorting = { sortBy: 'imports', sortDescending: true };
    updateRegister({ view: nextView, ...sorting });
  }
  function changeGood(code) {
    const isHidden = code && typeof view === 'number' && view < code.length;
    updateRegister({ hsCode: code, view: isHidden ? code.length : view });
  }
  function changeSorting(column) {
    const isSameColumn = column === sortBy;
    const startsDescending = column !== 'name' && column !== 'code';
    updateRegister({
      sortBy: column,
      sortDescending: isSameColumn ? !sortDescending : startsDescending,
    });
  }
  function clearFilters() {
    updateRegister({ countryId: null, hsCode: null });
    setYear(null);
  }
  function openRow(key) {
    if (view === REGISTER_VIEWS.PARTNERS) openDetail({ countryId: key, hsCode });
    else openDetail({ countryId, hsCode: key });
  }

  const Rows = layout === 'cards' ? RegisterCards : RegisterTable;
  return (
    <main className="container page-view">
      <PageHeader title={t('register.title')}>
        {t('register.lede', { counts: levelCounts(data) })}
      </PageHeader>
      <div className="card" id="register-card">
        <div className="split-row register__controls">
          <SegmentedControl options={VIEW_OPTIONS} value={view} onChange={changeView} />
          <div className="split-row">
            <span className="note">{t('register.showAs')}</span>
            <SegmentedControl
              options={LAYOUT_OPTIONS}
              value={layout}
              onChange={(nextLayout) => updateRegister({ layout: nextLayout })}
            />
          </div>
        </div>
        <div className="register__filters">
          <CountrySearch countryId={countryId} onChange={(id) => updateRegister({ countryId: id })} />
          <GoodSearch hsCode={hsCode} onChange={changeGood} />
          <YearSelect
            year={filters.year}
            firstYear={FIRST_YEAR}
            allYearsLabel={`${isDetailed ? FIRST_DETAILED_YEAR : FIRST_YEAR}–${PARTIAL_YEAR}`}
            onChange={(year) => {
              setYear(year);
              updateRegister({});
            }}
          />
          <button type="button" className="pill register__clear" onClick={clearFilters}>
            {t('register.clear')}
          </button>
        </div>
        {sortedRows ? (
          <>
            <p className="note register__summary">
              {coverageNote({ rowCount: sortedRows.length, isDetailed, year: filters.year })}
            </p>
            <Rows
              rows={pageRows}
              allRows={sortedRows}
              view={view}
              nameOfRow={nameOfRow}
              sorting={{ sortBy, sortDescending, onChange: changeSorting }}
              onOpenRow={openRow}
            />
            <Pagination
              page={page}
              pageCount={pageCount}
              onChange={(nextPage) => {
                updateRegister({ page: nextPage });
                document.getElementById('register-card').scrollIntoView();
              }}
            />
          </>
        ) : (
          <LoadingNote />
        )}
      </div>
    </main>
  );
}
