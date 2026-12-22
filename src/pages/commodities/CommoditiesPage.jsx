import { useMemo, useState } from 'react';
import { ColorDot } from '../../components/ColorDot';
import { GoodDetails } from '../../components/GoodDetails';
import { PageHeader } from '../../components/PageHeader';
import { SegmentedControl } from '../../components/SegmentedControl';
import { YearSelect } from '../../components/YearSelect';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useChapterTotals } from '../../hooks/useTradeTotals';
import {
  COLORS,
  DIRECTION_OPTIONS,
  DIRECTION_TEXT,
  GOOD_KINDS,
  METRIC_OPTIONS,
  PARTIAL_YEAR,
} from '../../lib/constants';
import { formatAmount, formatPercent } from '../../lib/format';
import { kindOfGood } from '../../lib/goods';
import { firstYearOf } from '../../lib/records';
import { useCustomsData } from '../../state/CustomsDataContext';
import { useExplorer } from '../../state/ExplorerContext';
import './CommoditiesPage.css';

const SHOWN_ON_PHONES = 15;
const PHONE = '(max-width: 900px)';

/** The six kinds of goods with their totals and chapter counts, in the order of the HS chapters. */
function kindTotals(chapters) {
  const totals = new Map(GOOD_KINDS.map((kind) => [kind.name, { total: 0, chapterCount: 0 }]));
  for (const { key, total } of chapters) {
    const entry = totals.get(kindOfGood(key).name);
    entry.total += total;
    entry.chapterCount += 1;
  }
  return GOOD_KINDS.map((kind) => ({ ...kind, ...totals.get(kind.name) }));
}

/** One card per kind of good: its share of the total, its amount and how many chapters it holds. */
function KindCards({ kinds, total, metric, kindName }) {
  return (
    <div className="kind-cards">
      {kinds.map((kind) => (
        <div
          key={kind.name}
          className={`kind-card ${kindName && kindName !== kind.name ? 'kind-card--dim' : ''}`}
          style={{ '--kind-color': kind.color }}
        >
          <span className="kind-card__name">{kind.name}</span>
          <b className="kind-card__share number">{formatPercent(kind.total, total)}</b>
          <span className="kind-card__amount">
            {formatAmount(kind.total, metric)}, {kind.chapterCount} chapters
          </span>
          <span className="kind-card__track">
            <i style={{ width: `${total ? (kind.total / total) * 100 : 0}%` }} />
          </span>
        </div>
      ))}
    </div>
  );
}

function ChapterRow({ rank, name, code, amount, share, width, isOpen, onOpen }) {
  return (
    <button
      type="button"
      className={`chapter-row ${isOpen ? 'chapter-row--open' : ''}`}
      aria-pressed={isOpen}
      onClick={onOpen}
    >
      <span className="chapter-row__rank number">{rank}</span>
      <span className="chapter-row__name">
        <ColorDot color={kindOfGood(code).color} />
        <span>{name}</span>
        <small>HS {code}</small>
      </span>
      <span className="chapter-row__amount number">{amount}</span>
      <span className="chapter-row__share">{share}</span>
      <span className="chapter-row__track">
        <i style={{ width: `${Math.max(0.6, width * 100)}%` }} />
      </span>
    </button>
  );
}

/** "Commodities": all HS2 chapters as a ranked list, with the chosen one opened beside it. */
export function CommoditiesPage() {
  const { goods } = useCustomsData();
  const { filters, setDirection, setMetric, setYear, openDetail } = useExplorer();
  const firstYear = firstYearOf(filters);
  const chapters = useChapterTotals();
  const isPhone = useMediaQuery(PHONE);

  const [kindName, setKindName] = useState(null);
  const [query, setQuery] = useState('');
  const [showsAll, setShowsAll] = useState(false);
  // undefined: the largest chapter is open; null: closed; else any HS code inside the open chapter
  const [chosenCode, setChosenCode] = useState(undefined);
  const openCode = chosenCode === undefined ? (chapters[0]?.key ?? null) : chosenCode;

  const total = chapters.reduce((sum, chapter) => sum + chapter.total, 0);
  const kinds = useMemo(() => kindTotals(chapters), [chapters]);

  const text = query.trim().toLowerCase();
  const matches = chapters
    .map((chapter, index) => ({ ...chapter, rank: index + 1 }))
    .filter(({ key }) => !kindName || kindOfGood(key).name === kindName)
    .filter(
      ({ key }) => !text || key.startsWith(text) || goods.nameOf(key).toLowerCase().includes(text),
    );
  const isShortened = isPhone && !showsAll && !text && matches.length > SHOWN_ON_PHONES;
  const shown = isShortened ? matches.slice(0, SHOWN_ON_PHONES) : matches;
  const matchesTotal = matches.reduce((sum, chapter) => sum + chapter.total, 0);

  function headline() {
    if (!chapters.length) return 'No records for this choice';
    const name = goods.nameOf(chapters[0].key);
    const verb = name.endsWith('s') ? 'are' : 'is';
    const share = formatPercent(chapters[0].total, total);
    return `${name} ${verb} ${share} of everything ${DIRECTION_TEXT[filters.direction].pastTense}`;
  }

  function open(code) {
    if (isPhone) openDetail({ hsCode: code });
    else setChosenCode(code);
  }

  const summary = kindName
    ? `${kindName}: ${matches.length} chapters, ${formatAmount(matchesTotal, filters.metric)}, ${formatPercent(matchesTotal, total)} of the total`
    : `${chapters.length} chapters, ${formatAmount(total, filters.metric)} in all`;

  return (
    <main className="container page-view">
      <PageHeader title="Commodities">
        Every HS2 chapter, largest first. The cards split the total by kind of good, and the buttons
        under them keep only one kind in the list. Pick a chapter to open it, then go on to HS4, HS6 and the final HS8 line.
      </PageHeader>
      <div className="commodities__controls">
        <SegmentedControl
          options={DIRECTION_OPTIONS}
          value={filters.direction}
          onChange={setDirection}
        />
        <SegmentedControl options={METRIC_OPTIONS} value={filters.metric} onChange={setMetric} />
        <YearSelect
          year={filters.year}
          firstYear={firstYear}
          allYearsLabel={`All years, ${firstYear}–${PARTIAL_YEAR}`}
          onChange={setYear}
        />
      </div>
      <h3 className="commodities__headline">{headline()}</h3>

      <div className="card goods-explorer" style={{ '--bar-color': COLORS[filters.direction] }}>
        <KindCards kinds={kinds} total={total} metric={filters.metric} kindName={kindName} />
        <div className="kind-chips">
          {kinds.map((kind) => (
            <button
              key={kind.name}
              type="button"
              className={`kind-chip ${kindName === kind.name ? 'kind-chip--on' : ''}`}
              aria-pressed={kindName === kind.name}
              onClick={() => setKindName(kindName === kind.name ? null : kind.name)}
            >
              <ColorDot color={kind.color} />
              {kind.name}
            </button>
          ))}
        </div>

        <div className="goods-explorer__body">
          <div className="goods-explorer__list">
            <input
              className="field"
              type="search"
              placeholder="Find a chapter by name or code"
              aria-label="Find a chapter by name or code"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <p className="note goods-explorer__summary">{summary}</p>
            <div className="chapter-rows">
              {shown.map((chapter) => (
                <ChapterRow
                  key={chapter.key}
                  rank={chapter.rank}
                  code={chapter.key}
                  name={goods.nameOf(chapter.key)}
                  amount={formatAmount(chapter.total, filters.metric)}
                  share={formatPercent(chapter.total, total)}
                  width={chapter.total / chapters[0].total}
                  isOpen={!isPhone && Boolean(openCode?.startsWith(chapter.key))}
                  onOpen={() => open(chapter.key)}
                />
              ))}
              {!shown.length && <p className="note chapter-rows__empty">No chapter matches.</p>}
            </div>
            {isShortened && (
              <button type="button" className="text-button" onClick={() => setShowsAll(true)}>
                Show all {matches.length} chapters
              </button>
            )}
          </div>

          {!isPhone && (
            <div className="goods-explorer__detail">
              {openCode ? (
                <div key={openCode.slice(0, 2)} className="goods-explorer__opened">
                  <GoodDetails
                    hsCode={openCode}
                    isWide
                    onSelectGood={setChosenCode}
                    onClose={() => setChosenCode(null)}
                  />
                </div>
              ) : (
                <p className="note goods-explorer__placeholder">
                  Pick a chapter from the list to see what is inside it, who it is traded with, and
                  how it changed year by year.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
