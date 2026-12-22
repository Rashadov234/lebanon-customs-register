import { useState } from 'react';
import { useTooltip } from '../../components/Tooltip';
import { SECTIONS } from '../../hooks/useHashRoute';
import { useChapterTotals } from '../../hooks/useTradeTotals';
import { DIRECTION_TEXT } from '../../lib/constants';
import { formatAmount, formatPercent } from '../../lib/format';
import { useCustomsData } from '../../state/CustomsDataContext';
import { useExplorer } from '../../state/ExplorerContext';
import { ExpandedTile } from './ExpandedTile';
import './GoodsSection.css';

const SHOWN_AT_FIRST = 23;

/** Tiles get smaller down the ranking. */
function tileSize(rank) {
  if (rank < 2) return 'goods-tile--largest';
  if (rank < 5) return 'goods-tile--large';
  if (rank < 11) return 'goods-tile--medium';
  return '';
}

function GoodsTile({ name, total, share, fill, size, onOpen }) {
  const tooltip = useTooltip();
  return (
    <button
      type="button"
      className={`goods-tile ${size}`}
      onClick={onOpen}
      {...tooltip(`${name}: ${total}, ${share}`)}
    >
      <span className="goods-tile__fill" style={{ height: `${Math.max(3, fill * 100)}%` }} />
      <b>{name}</b>
      <span className="goods-tile__total">{total}</span>
    </button>
  );
}

/** "Goods": HS2 chapters as tiles. A tile opens in place, down to the last HS8 line. */
export function GoodsSection() {
  const { goods } = useCustomsData();
  const { filters } = useExplorer();
  const chapters = useChapterTotals();
  const [showsAll, setShowsAll] = useState(false);
  const [openCode, setOpenCode] = useState(null); // any HS code inside the open chapter

  const total = chapters.reduce((sum, chapter) => sum + chapter.total, 0);
  const shown = showsAll ? chapters : chapters.slice(0, SHOWN_AT_FIRST);

  function headline() {
    if (!chapters.length) return 'No records for this choice';
    const name = goods.nameOf(chapters[0].key);
    const verb = name.endsWith('s') ? 'are' : 'is';
    const share = formatPercent(chapters[0].total, total);
    return `${name} ${verb} ${share} of everything ${DIRECTION_TEXT[filters.direction].pastTense}`;
  }

  return (
    <section className="section" id={SECTIONS.GOODS}>
      <h2>{headline()}</h2>
      <p className="lede">
        Tiles are HS2 chapters, filled to show their size against the largest. Click one to open it,
        then keep clicking to go from chapter to HS4, HS6 and the final HS8 line.
      </p>
      <div className={`goods-tiles goods-tiles--${filters.direction}`}>
        {shown.map((chapter, rank) =>
          openCode?.startsWith(chapter.key) ? (
            <ExpandedTile
              key={chapter.key}
              hsCode={openCode}
              onSelectGood={setOpenCode}
              onClose={() => setOpenCode(null)}
            />
          ) : (
            <GoodsTile
              key={chapter.key}
              name={goods.nameOf(chapter.key)}
              total={formatAmount(chapter.total, filters.metric)}
              share={formatPercent(chapter.total, total)}
              fill={chapter.total / chapters[0].total}
              size={tileSize(rank)}
              onOpen={() => setOpenCode(chapter.key)}
            />
          ),
        )}
      </div>
      <button type="button" className="text-button" onClick={() => setShowsAll(!showsAll)}>
        {showsAll ? 'Show the largest only' : `Show all ${chapters.length} chapters`}
      </button>
    </section>
  );
}
