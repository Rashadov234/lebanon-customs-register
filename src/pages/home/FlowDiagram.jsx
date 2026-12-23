import { useEffect, useRef, useState } from 'react';
import { useTooltip } from '../../components/Tooltip';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { COLORS } from '../../lib/constants';
import { bandPath, hasInlineLabel, LABEL_MARGIN, wrapLabel } from '../../lib/flow';
import { formatAmount, formatPercent } from '../../lib/format';
import './FlowDiagram.css';
import { t } from '../../i18n';

const ANIMATION_MS = 700;

const mix = (from, to, progress) => from + (to - from) * progress;

/** Where a band without a previous position starts: traces fade in, other bands open from a line. */
function startOf(band) {
  const { shape } = band;
  if (band.isTrace) return { shape, opacity: 0 };
  const middle0 = (shape.top0 + shape.bottom0) / 2;
  const middle1 = (shape.top1 + shape.bottom1) / 2;
  return {
    opacity: 0,
    shape: { ...shape, top0: middle0, bottom0: middle0, top1: middle1, bottom1: middle1 },
  };
}

function mixBands(from, to, progress) {
  const shape = Object.fromEntries(
    Object.entries(to.shape).map(([side, value]) => [side, mix(from.shape[side], value, progress)]),
  );
  return { ...to, shape, opacity: mix(from.opacity, to.opacity, progress) };
}

/** Moves bands smoothly from where they were last drawn to their new places. */
function useAnimatedBands(bands) {
  const isReduced = useReducedMotion();
  const [drawnBands, setDrawnBands] = useState([]);
  const lastDrawn = useRef(new Map());

  useEffect(() => {
    if (isReduced) return undefined;
    const starts = new Map(
      bands.map((band) => [band.id, lastDrawn.current.get(band.id) ?? startOf(band)]),
    );
    const startTime = performance.now();
    let frame = 0;
    const draw = (now) => {
      const time = Math.min(1, Math.max(0, (now - startTime) / ANIMATION_MS));
      const eased = 1 - (1 - time) ** 3;
      const next = bands.map((band) => mixBands(starts.get(band.id), band, eased));
      lastDrawn.current = new Map(next.map((band) => [band.id, band]));
      setDrawnBands(next);
      if (time < 1) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [bands, isReduced]);

  return isReduced ? bands : drawnBands;
}

function Bands({ bands, tooltipFor, onSelect }) {
  const drawnBands = useAnimatedBands(bands);
  return drawnBands.map(({ id, nodeKey, color, opacity, shape }) => (
    <path
      key={id}
      className="flow-diagram__band"
      d={bandPath(shape)}
      fill={color}
      fillOpacity={opacity}
      onClick={() => onSelect(nodeKey)}
      {...tooltipFor(nodeKey)}
    />
  ));
}

/** An em space: about the width of one letter, and kept as it is inside SVG text. */
const LABEL_GAP = '\u2003';

/**
 * A label on one line: "Turkey $12.2B". The gap is a space character, not an x offset, because
 * an offset always moves right while Arabic puts the amount on the left of the name.
 */
const InlineLabel = ({ node, amount, x, anchor, maxWidth }) => (
  <text x={x} y={node.centerY + 5} textAnchor={anchor}>
    <tspan>{fitInlineName(node.label, amount, maxWidth)}</tspan>
    {LABEL_GAP}
    <tspan className="flow-diagram__amount">{amount}</tspan>
  </text>
);

/** Longest line of a stacked label, in characters. */
const wrapLength = (isCompact) => (isCompact ? 14 : 26);

/** The fonts of FlowDiagram.css, for measuring labels before they are drawn. */
const LABEL_FONTS = {
  name: '700 14.5px Cairo, sans-serif',
  amount: '600 14px Cairo, sans-serif',
  /** Phones: names and amounts are both 12.5px */
  compact: '700 12.5px Cairo, sans-serif',
};
let measuringContext;

function textWidth(text, font) {
  measuringContext ??= document.createElement('canvas').getContext('2d');
  measuringContext.font = font;
  return measuringContext.measureText(text).width;
}

/**
 * Returns labelWidth(node, isInline, isCompact) for layoutFlow(): how wide a node's label will be. The amount
 * is measured at its total, which is the longest it gets. A tenth is added in case Cairo has not
 * loaded yet and a fallback font is measured instead.
 */
export const flowLabelWidth = (metric) => (node, isInline, isCompact) => {
  const amount = formatAmount(node.total, metric);
  if (isInline) {
    const parts = [
      textWidth(node.label, LABEL_FONTS.name),
      textWidth(LABEL_GAP, LABEL_FONTS.name),
      textWidth(amount, LABEL_FONTS.amount),
    ];
    return parts.reduce((sum, part) => sum + part, 0) * 1.1;
  }
  const font = isCompact ? LABEL_FONTS.compact : LABEL_FONTS.name;
  const lines = wrapLabel(node.label, wrapLength(isCompact));
  const amountFont = isCompact ? LABEL_FONTS.compact : LABEL_FONTS.amount;
  const widths = lines.map((line) => textWidth(line, font));
  return Math.max(...widths, textWidth(amount, amountFont)) * 1.1;
};

/**
 * The name of a one-line label, shortened with "…" when the label would not fit in `maxWidth`.
 * That happens on narrow screens, where the room beside the columns stops growing.
 */
function fitInlineName(name, amount, maxWidth) {
  const rest = textWidth(LABEL_GAP, LABEL_FONTS.name) + textWidth(amount, LABEL_FONTS.amount);
  const fits = (text) => (textWidth(text, LABEL_FONTS.name) + rest) * 1.1 <= maxWidth;
  if (fits(name)) return name;
  let shortened = name;
  while (shortened.length > 1 && !fits(`${shortened}…`)) shortened = shortened.slice(0, -1);
  return `${shortened.trimEnd()}…`;
}

/** A label with the name above the amount, wrapped when it is long. */
function StackedLabel({ node, amount, x, anchor, isCompact }) {
  const lineHeight = isCompact ? 14 : 18;
  const firstBaseline = isCompact ? 8 : 12;
  const lines = wrapLabel(node.label, wrapLength(isCompact));
  const top = node.centerY - (lines.length * lineHeight) / 2 + firstBaseline;
  return (
    <text textAnchor={anchor}>
      {lines.map((line, index) => (
        <tspan key={line} x={x} y={top + index * lineHeight}>
          {line}
        </tspan>
      ))}
      <tspan className="flow-diagram__amount" x={x} y={top + lines.length * lineHeight}>
        {amount}
      </tspan>
    </text>
  );
}

function FlowNode({ node, isLeft, layout, tracedAmount, metric, tooltip, onSelect }) {
  const { width, gutter, nodeWidth, isCompact, selected, isLeftSelected } = layout;
  const isSelected = node === selected;
  const isOnSelectedSide = isLeft === isLeftSelected;
  const isDimmed =
    selected && !isSelected && (isOnSelectedSide || tracedAmount === undefined);
  const barX = isLeft ? gutter : width - gutter - nodeWidth;
  const label = {
    node,
    amount: formatAmount(tracedAmount ?? node.total, metric),
    x: isLeft ? gutter - 9 : width - gutter + 9,
    anchor: isLeft ? 'end' : 'start',
  };

  function handleKeyDown(event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    onSelect(node.key);
  }

  return (
    <g
      className={`flow-diagram__node ${isDimmed ? 'flow-diagram__node--dimmed' : ''}`}
      tabIndex="0"
      role="button"
      aria-pressed={isSelected}
      aria-label={`${node.label}, ${formatAmount(node.total, metric)}`}
      onClick={() => onSelect(node.key)}
      onKeyDown={handleKeyDown}
      {...tooltip}
    >
      {/* An invisible area that makes the whole label easy to click */}
      <rect
        x={isLeft ? 0 : width - gutter - nodeWidth}
        y={node.centerY - node.slot / 2 - 3}
        width={gutter + nodeWidth}
        height={node.slot + 6}
        fill="transparent"
      />
      <rect
        x={barX}
        y={node.y}
        width={nodeWidth}
        height={Math.max(1, node.height)}
        rx={Math.min(3, node.height / 2)}
        fill={node.color}
      />
      {hasInlineLabel(node, isCompact) ? (
        <InlineLabel {...label} maxWidth={gutter - LABEL_MARGIN} />
      ) : (
        <StackedLabel {...label} isCompact={isCompact} />
      )}
    </g>
  );
}

/** The block in the middle that everything passes through. */
function LebanonBlock({ layout, amount }) {
  const { trunk, width, height, isCompact } = layout;
  return (
    <>
      <rect {...trunk} rx="10" fill={COLORS.ink} />
      {isCompact ? (
        <text
          className="flow-diagram__lebanon"
          transform={`translate(${width / 2 + 6} ${height / 2}) rotate(-90)`}
          textAnchor="middle"
        >
          {t('common.lebanon')} {amount}
        </text>
      ) : (
        <text
          className="flow-diagram__lebanon"
          x={width / 2}
          y={height / 2 - 4}
          textAnchor="middle"
        >
          {t('common.lebanon')}
          <tspan className="flow-diagram__lebanon-amount" x={width / 2} dy="26">
            {amount}
          </tspan>
        </text>
      )}
    </>
  );
}

/** Draws a layout made by layoutFlow(). Clicking a band or a label calls onSelect(nodeKey). */
export function FlowDiagram({ layout, total, metric, onSelect }) {
  const tooltip = useTooltip();
  const { left, right, bands, selected, traced, width, height } = layout;
  const tracedAmounts = new Map(traced.map(({ node, amount }) => [node.key, amount]));
  const nodeByKey = new Map([...left, ...right].map((node) => [node.key, node]));

  function tooltipFor(nodeKey) {
    const node = nodeByKey.get(nodeKey);
    if (!node) return {};
    const share = formatPercent(node.total, total);
    return tooltip(
      <>
        {node.label}: {formatAmount(node.total, metric)}, {share}
        {tracedAmounts.has(nodeKey) && (
          <>
            <br />
            {selected.label}: {formatAmount(tracedAmounts.get(nodeKey), metric)}
          </>
        )}
      </>,
    );
  }

  const renderNode = (isLeft) => (node) => (
    <FlowNode
      key={node.key}
      node={node}
      isLeft={isLeft}
      layout={layout}
      tracedAmount={tracedAmounts.get(node.key)}
      metric={metric}
      tooltip={tooltipFor(node.key)}
      onSelect={onSelect}
    />
  );

  return (
    <svg
      className="flow-diagram"
      viewBox={`0 0 ${width} ${height}`}
      style={{ height }}
      role="group"
      aria-label={t('partners.diagramLabel')}
    >
      <Bands bands={bands} tooltipFor={tooltipFor} onSelect={onSelect} />
      {left.map(renderNode(true))}
      {right.map(renderNode(false))}
      {total > 0 && (
        <LebanonBlock layout={layout} amount={formatAmount(selected?.total ?? total, metric)} />
      )}
    </svg>
  );
}
