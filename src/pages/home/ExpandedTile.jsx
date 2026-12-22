import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GoodDetails } from '../../components/GoodDetails';
import { scrollBehavior } from '../../hooks/useMediaQuery';
import './ExpandedTile.css';

/** How many rows of the tile grid an element of this height needs. */
function rowsNeeded(height, grid) {
  const { gridAutoRows, rowGap } = getComputedStyle(grid);
  const gap = parseFloat(rowGap);
  return Math.ceil((height + gap) / (parseFloat(gridAutoRows) + gap));
}

/** An opened tile. It spans the whole width, and as many grid rows as its contents need. */
export function ExpandedTile({ hsCode, onSelectGood, onClose }) {
  const tileRef = useRef(null);
  const contentRef = useRef(null);
  const [rows, setRows] = useState(6);

  useLayoutEffect(() => {
    const tile = tileRef.current;
    const content = contentRef.current;
    const measure = () => {
      if (!content.offsetHeight) return; // hidden
      const { paddingTop, paddingBottom, borderTopWidth, borderBottomWidth } =
        getComputedStyle(tile);
      const frame = [paddingTop, paddingBottom, borderTopWidth, borderBottomWidth]
        .map(parseFloat)
        .reduce((sum, size) => sum + size, 0);
      setRows(rowsNeeded(content.offsetHeight + frame, tile.parentElement));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    tileRef.current.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() });
  }, []);

  return (
    <div className="expanded-tile" ref={tileRef} style={{ gridRow: `span ${rows}` }}>
      <div ref={contentRef}>
        <GoodDetails hsCode={hsCode} isWide onSelectGood={onSelectGood} onClose={onClose} />
      </div>
    </div>
  );
}
