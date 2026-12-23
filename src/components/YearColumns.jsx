import { useLayoutEffect, useRef } from 'react';
import { useElementWidth } from '../hooks/useElementWidth';
import { COLORS, DIRECTIONS, PARTIAL_YEAR } from '../lib/constants';
import { formatAmount, formatChartLabel, formatYear } from '../lib/format';
import { amountOf, fillYears } from '../lib/records';
import { useTooltip } from './Tooltip';
import './YearColumns.css';
import { t } from '../i18n';

const MIN_WIDTH = 640; // narrower screens scroll sideways
const LARGEST_COLUMN = 250;
const LABEL_SPACE = 32;
const YEAR_LABEL_SPACE = 36;
const UP = -1;
const DOWN = 1;

/** A column with rounded outer corners. It grows up or down from `baseline`. */
function columnPath({ x, width, baseline, height, growth }) {
  const corner = Math.min(5, height);
  const end = baseline + growth * height;
  const cornerStart = baseline + growth * (height - corner);
  return [
    `M${x} ${baseline}V${cornerStart}`,
    `Q${x} ${end} ${x + corner} ${end}`,
    `H${x + width - corner}`,
    `Q${x + width} ${end} ${x + width} ${cornerStart}`,
    `V${baseline}Z`,
  ].join('');
}

/** The pale ribbon that joins one year's column to the next. */
function ribbonPath({ fromX, toX, baseline, fromHeight, toHeight, growth }) {
  const middle = (fromX + toX) / 2;
  const fromY = baseline + growth * fromHeight;
  const toY = baseline + growth * toHeight;
  return `M${fromX} ${baseline}L${fromX} ${fromY}C${middle} ${fromY} ${middle} ${toY} ${toX} ${toY}L${toX} ${baseline}Z`;
}

function layoutColumns(records, metric, availableWidth) {
  const width = Math.max(availableWidth, MIN_WIDTH);
  const years = records.map((record) => ({
    year: record.year,
    imports: amountOf(record, { direction: DIRECTIONS.IMPORTS, metric }),
    exports: amountOf(record, { direction: DIRECTIONS.EXPORTS, metric }),
  }));
  const largestImports = Math.max(...years.map(({ imports }) => imports));
  const largestExports = Math.max(...years.map(({ exports }) => exports));
  const scale = LARGEST_COLUMN / Math.max(largestImports, largestExports, 1);
  const slotWidth = width / years.length;
  const importsBaseline = largestImports * scale + LABEL_SPACE;
  const exportsBaseline = importsBaseline + YEAR_LABEL_SPACE;

  return {
    width,
    height: exportsBaseline + largestExports * scale + LABEL_SPACE,
    slotWidth,
    columnWidth: Math.min(46, slotWidth * 0.56),
    fontSize: width < 760 ? 12 : 14,
    importsBaseline,
    exportsBaseline,
    years: years.map((entry, index) => ({
      ...entry,
      centerX: slotWidth * (index + 0.5),
      importsHeight: entry.imports * scale,
      exportsHeight: entry.exports * scale,
    })),
  };
}

function Ribbons({ layout }) {
  const { years, columnWidth, importsBaseline, exportsBaseline } = layout;
  return years.slice(0, -1).map((current, index) => {
    const next = years[index + 1];
    const edges = {
      fromX: current.centerX + columnWidth / 2,
      toX: next.centerX - columnWidth / 2,
    };
    const importsRibbon = ribbonPath({
      ...edges,
      baseline: importsBaseline,
      fromHeight: current.importsHeight,
      toHeight: next.importsHeight,
      growth: UP,
    });
    const exportsRibbon = ribbonPath({
      ...edges,
      baseline: exportsBaseline,
      fromHeight: current.exportsHeight,
      toHeight: next.exportsHeight,
      growth: DOWN,
    });
    return (
      <g key={current.year} fillOpacity="0.2">
        <path d={importsRibbon} fill={COLORS.imports} />
        <path d={exportsRibbon} fill={COLORS.exports} />
      </g>
    );
  });
}

function YearColumn({ entry, layout, metric, isSelected, isDimmed, onSelect }) {
  const tooltip = useTooltip();
  const { year, imports, exports, centerX, importsHeight, exportsHeight } = entry;
  const { slotWidth, columnWidth, height, fontSize, importsBaseline, exportsBaseline } = layout;
  const opacity = (isDimmed ? 0.62 : 1) * (year === PARTIAL_YEAR ? 0.55 : 1);
  const column = { x: centerX - columnWidth / 2, width: columnWidth };
  const cameIn = formatAmount(imports, metric);
  const wentOut = formatAmount(exports, metric);

  function handleKeyDown(event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    onSelect?.(year);
  }

  return (
    <g
      className={isSelected ? 'year-columns__year--on' : ''}
      tabIndex="0"
      role="button"
      aria-label={t('trend.columnLabel', { year, in: cameIn, out: wentOut })}
      onClick={() => onSelect?.(year)}
      onKeyDown={handleKeyDown}
      {...tooltip(
        <>
          {formatYear(year)}
          <br />
          {t('common.in')} {cameIn}
          <br />
          {t('common.out')} {wentOut}
        </>,
      )}
    >
      <rect
        className="year-columns__backdrop"
        x={centerX - slotWidth / 2 + 1}
        y="0"
        width={slotWidth - 2}
        height={height}
        rx="10"
      />
      {imports > 0 && (
        <path
          d={columnPath({
            ...column,
            baseline: importsBaseline,
            height: importsHeight,
            growth: UP,
          })}
          fill={COLORS.imports}
          fillOpacity={opacity}
        />
      )}
      {exports > 0 && (
        <path
          d={columnPath({
            ...column,
            baseline: exportsBaseline,
            height: exportsHeight,
            growth: DOWN,
          })}
          fill={COLORS.exports}
          fillOpacity={opacity}
        />
      )}
      <text
        className="year-columns__imports"
        x={centerX}
        y={importsBaseline - importsHeight - 9}
        fontSize={fontSize}
      >
        {imports > 0 && formatChartLabel(imports, metric)}
      </text>
      <text x={centerX} y={importsBaseline + 24} fontSize={fontSize + 1}>
        {year}
      </text>
      <text x={centerX} y={exportsBaseline + exportsHeight + 19} fontSize={fontSize}>
        {exports > 0 && formatChartLabel(exports, metric)}
      </text>
    </g>
  );
}

/** Imports above the line and exports below it, year by year. */
export function YearColumns({ records, firstYear, metric, selectedYear = null, onSelectYear }) {
  const [containerRef, containerWidth] = useElementWidth();
  const layout = layoutColumns(fillYears(records, firstYear), metric, containerWidth);
  const selectedIndex = layout.years.findIndex(({ year }) => year === selectedYear);

  // On narrow screens, scroll sideways so that the selected year is in the middle.
  const lastCentered = useRef(null);
  useLayoutEffect(() => {
    const container = containerRef.current;
    const needsScroll = container.scrollWidth > container.clientWidth + 4;
    if (!containerWidth || selectedIndex < 0 || lastCentered.current === selectedYear) return;
    lastCentered.current = selectedYear;
    if (!needsScroll) return;
    const position = (selectedIndex + 0.5) / layout.years.length;
    container.scrollLeft = position * container.scrollWidth - container.clientWidth / 2;
  }, [containerRef, containerWidth, selectedIndex, selectedYear, layout.years.length]);

  return (
    <div className="year-columns" ref={containerRef}>
      {containerWidth > 0 && (
        <svg
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          role="group"
          aria-label={t('trend.chartLabel')}
        >
          <Ribbons layout={layout} />
          {layout.years.map((entry) => (
            <YearColumn
              key={entry.year}
              entry={entry}
              layout={layout}
              metric={metric}
              isSelected={entry.year === selectedYear}
              isDimmed={selectedYear !== null && entry.year !== selectedYear}
              onSelect={onSelectYear}
            />
          ))}
        </svg>
      )}
    </div>
  );
}
