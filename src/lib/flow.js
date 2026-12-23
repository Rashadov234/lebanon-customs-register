/**
 * Turns trade records into the flow diagram: partners on the left, Lebanon in the middle, goods on
 * the right. buildFlow() totals the trade, layoutFlow() places it on the screen.
 */
import { COLORS, GOOD_KINDS, NOT_A_COUNTRY, REGION_COLORS } from './constants';
import { kindOfGood } from './goods';
import { countryIdOf, hsCodeAtLevel, rankTotals } from './records';
import { t } from '../i18n';

const LARGEST_SHOWN = 10;

/** The goods view that groups chapters into six kinds. The other views are HS levels: 2, 4, 6, 8. */
export const GOODS_KINDS_VIEW = 'kinds';

export const NODE_TYPES = {
  REGION: 'region',
  COUNTRY: 'country',
  OTHER_COUNTRIES: 'otherCountries',
  KIND: 'kind',
  CHAPTER: 'chapter', // a good at any HS level
  OTHER_CHAPTERS: 'otherChapters',
};

const isOthers = (node) =>
  node.type === NODE_TYPES.OTHER_COUNTRIES || node.type === NODE_TYPES.OTHER_CHAPTERS;

const linkKey = (leftKey, rightKey) => `${leftKey}>${rightKey}`;
const createNode = (type, id, label, color) => ({ key: `${type}:${id}`, type, id, label, color });

/** Returns a function that finds the left-hand node of a country. */
function partnerNodeFinder({ partnerView, rankedCountries, countryById, countryColor }) {
  if (partnerView === 'regions') {
    return (countryId) => {
      const { region } = countryById.get(countryId);
      return createNode(NODE_TYPES.REGION, region, region, REGION_COLORS[region]);
    };
  }
  const largest = new Set(rankedCountries.slice(0, LARGEST_SHOWN).map(({ key }) => key));
  const othersLabel = t('partners.others', { count: rankedCountries.length - largest.size });
  return (countryId) =>
    largest.has(countryId)
      ? createNode(NODE_TYPES.COUNTRY, countryId, countryById.get(countryId).name, countryColor)
      : createNode(NODE_TYPES.OTHER_COUNTRIES, 'all', othersLabel, COLORS.neutral);
}

/** The HS level that a goods view totals by: kinds are built from chapters. */
export const goodsLevelOf = (goodsView) => (goodsView === GOODS_KINDS_VIEW ? 2 : goodsView);

/** Returns a function that finds the right-hand node of an HS code at the view's level. */
function goodNodeFinder({ goodsView, rankedGoods, goods }) {
  if (goodsView === GOODS_KINDS_VIEW) {
    return (chapter) => {
      const kind = kindOfGood(chapter);
      return createNode(NODE_TYPES.KIND, GOOD_KINDS.indexOf(kind), kind.name, kind.color);
    };
  }
  const largest = new Set(rankedGoods.slice(0, LARGEST_SHOWN).map(({ key }) => key));
  const othersLabel = t('partners.others', { count: rankedGoods.length - largest.size });
  // HS6 and HS8 names are long, so the diagram uses the short form: "Cars (8703.23)"
  const nameOf = goodsView > 4 ? goods.shortNameOf : goods.nameOf;
  return (code) =>
    largest.has(code)
      ? createNode(NODE_TYPES.CHAPTER, code, nameOf(code), kindOfGood(code).color)
      : createNode(NODE_TYPES.OTHER_CHAPTERS, 'all', othersLabel, COLORS.neutral);
}

/** Adds an amount to a node, creating the node the first time it is seen. */
function addToNode(nodes, node, amount) {
  if (!nodes.has(node.key)) nodes.set(node.key, { ...node, total: 0 });
  nodes.get(node.key).total += amount;
}

/** Largest first, with "others" always last. */
const sortNodes = (nodes) =>
  [...nodes.values()].sort((a, b) => isOthers(a) - isOthers(b) || b.total - a.total);

/**
 * records: country x HS4 records, or country x HS8 for the HS6 and HS8 views.
 * partnerView: 'regions' | 'countries'. goodsView: 'kinds', or an HS level: 2, 4, 6 or 8.
 * Returns { left, right, links, total }, where links maps a left and right node to their shared total.
 */
export function buildFlow({
  records,
  filters,
  partnerView,
  goodsView,
  countryById,
  goods,
  countryColor,
}) {
  const known = records.filter((record) => countryById.has(record.countryId));
  const toGood = hsCodeAtLevel(goodsLevelOf(goodsView));
  const pairKeyOf = (record) => `${record.countryId}|${toGood(record)}`;

  const rankedCountries = rankTotals(known, countryIdOf, filters, true);
  const rankedGoods = rankTotals(known, toGood, filters, true);
  const pairs = rankTotals(known, pairKeyOf, filters, true);

  const findPartner = partnerNodeFinder({
    partnerView,
    rankedCountries,
    countryById,
    countryColor,
  });
  const findGood = goodNodeFinder({ goodsView, rankedGoods, goods });

  const left = new Map();
  const right = new Map();
  const links = new Map();
  let total = 0;
  for (const { key, total: amount } of pairs) {
    const [countryId, code] = key.split('|');
    const partner = findPartner(Number(countryId));
    const good = findGood(code);
    const link = linkKey(partner.key, good.key);
    addToNode(left, partner, amount);
    addToNode(right, good, amount);
    links.set(link, (links.get(link) ?? 0) + amount);
    total += amount;
  }
  return { left: sortNodes(left), right: sortNodes(right), links, total };
}

/** The left-hand node named in the section headline. */
export const leadingPartner = ({ left }) =>
  left.find((node) => !isOthers(node) && node.id !== NOT_A_COUNTRY) ?? left[0];

/** The single largest partner-to-good flow, ignoring the "others" groups. */
export function largestLink({ left, right }, links) {
  let largest = { amount: 0 };
  for (const partner of left.filter((node) => !isOthers(node))) {
    for (const good of right.filter((node) => !isOthers(node))) {
      const amount = links.get(linkKey(partner.key, good.key)) ?? 0;
      if (amount > largest.amount) largest = { partner, good, amount };
    }
  }
  return largest;
}

/** What the selected node is made of on the other side, largest first, without "others". */
export const mainCounterparts = (traced) =>
  traced.filter(({ node }) => !isOthers(node)).sort((a, b) => b.amount - a.amount);

/* ---------- layout ---------- */

const NODE_WIDTH = 9;
const TRUNK_SHARE = 0.72;

function sizesFor(width) {
  const isCompact = width < 700;
  return {
    isCompact,
    height: isCompact ? 700 : 560,
    gutter: isCompact ? 104 : Math.min(230, width * 0.21),
    trunkWidth: isCompact ? 46 : 112,
    /** Small nodes still get this much room, so that their labels do not overlap. */
    minSlot: isCompact ? 46 : 26,
    gap: isCompact ? 8 : 10,
  };
}

/** Finds the largest pixels-per-unit scale at which both columns and the trunk fit the height. */
function findScale({ left, right, total }, { height, minSlot, gap }) {
  const columnHeight = (nodes, scale) =>
    nodes.reduce((sum, node) => sum + Math.max(scale * node.total, minSlot) + gap, -gap);
  const fits = (scale) =>
    columnHeight(left, scale) <= height &&
    columnHeight(right, scale) <= height &&
    scale * total <= height * TRUNK_SHARE;

  let low = 0;
  let high = height / (total || 1);
  for (let step = 0; step < 30; step += 1) {
    const middle = (low + high) / 2;
    if (fits(middle)) low = middle;
    else high = middle;
  }
  return low;
}

/** Stacks nodes in a column. `trunkY` is where the node's band meets the Lebanon block. */
function placeColumn(nodes, { scale, height, minSlot, gap, total }) {
  const slots = nodes.map((node) => Math.max(scale * node.total, minSlot));
  const columnHeight = slots.reduce((sum, slot) => sum + slot + gap, -gap);
  let y = (height - columnHeight) / 2;
  let trunkY = (height - scale * total) / 2;
  return nodes.map((node, index) => {
    const slot = slots[index];
    const nodeHeight = scale * node.total;
    const placed = {
      ...node,
      slot,
      height: nodeHeight,
      y: y + (slot - nodeHeight) / 2,
      centerY: y + slot / 2,
      trunkY,
    };
    y += slot + gap;
    trunkY += nodeHeight;
    return placed;
  });
}

/** A band from (x0, y0) to (x1, y1) with the same thickness at both ends. */
const createShape = (x0, y0, x1, y1, thickness) => ({
  x0,
  top0: y0,
  bottom0: y0 + thickness,
  x1,
  top1: y1,
  bottom1: y1 + thickness,
});

/**
 * Splits the selected node into coloured bands, one for each node it trades with on the other side,
 * and carries each band through Lebanon to where it ends.
 */
function traceSelection({ selected, left, right, links, scale, edges }) {
  const isLeft = left.includes(selected);
  const [ownSide, otherSide] = isLeft ? [left, right] : [right, left];
  const amountBetween = (own, other) =>
    links.get(isLeft ? linkKey(own.key, other.key) : linkKey(other.key, own.key)) ?? 0;

  const traced = [];
  const bands = [];
  let offsetInSelected = 0;
  for (const other of otherSide) {
    const amount = amountBetween(selected, other);
    if (!amount) continue;
    traced.push({ node: other, amount });

    const thickness = scale * amount;
    const nodesBefore = ownSide.slice(0, ownSide.indexOf(selected));
    const offsetInOther =
      scale * nodesBefore.reduce((sum, node) => sum + amountBetween(node, other), 0);

    const [leftNode, leftOffset] = isLeft ? [selected, offsetInSelected] : [other, offsetInOther];
    const [rightNode, rightOffset] = isLeft ? [other, offsetInOther] : [selected, offsetInSelected];
    const band = { nodeKey: other.key, color: other.color, opacity: 0.62, isTrace: true };
    bands.push({
      ...band,
      id: `trace-left-${other.key}`,
      shape: createShape(
        edges.leftNode,
        leftNode.y + leftOffset,
        edges.trunkLeft,
        leftNode.trunkY + leftOffset,
        thickness,
      ),
    });
    bands.push({
      ...band,
      id: `trace-right-${other.key}`,
      shape: createShape(
        edges.trunkRight,
        rightNode.trunkY + rightOffset,
        edges.rightNode,
        rightNode.y + rightOffset,
        thickness,
      ),
    });
    offsetInSelected += thickness;
  }
  return { traced, bands };
}

/** Thin nodes have no room for two lines, so their name and amount share one. */
export const hasInlineLabel = (node, isCompact) => !isCompact && node.slot < 40;

/** Room for labels never takes more than this share of the width, so the bands stay visible. */
const MAX_GUTTER_SHARE = 0.3;
/** Space between a node and its label, and between the label and the edge. */
export const LABEL_MARGIN = 9 + 8;

/**
 * Places every node, band and the Lebanon block for a drawing of the given width.
 * `labelWidth(node, isInline, isCompact)` gives a label's width in pixels; the room beside each column grows
 * to fit the widest one. Labels are longer in Arabic.
 */
export function layoutFlow(flow, width, selectedKey, labelWidth) {
  const sizes = sizesFor(width);
  const scale = findScale(flow, sizes);
  const left = placeColumn(flow.left, { ...sizes, scale, total: flow.total });
  const right = placeColumn(flow.right, { ...sizes, scale, total: flow.total });
  if (labelWidth) {
    const { isCompact } = sizes;
    const widest = Math.max(
      ...[...left, ...right].map((node) =>
        labelWidth(node, hasInlineLabel(node, isCompact), isCompact),
      ),
    );
    sizes.gutter = Math.min(
      Math.max(sizes.gutter, widest + LABEL_MARGIN),
      width * MAX_GUTTER_SHARE,
    );
  }
  const { height, gutter, trunkWidth } = sizes;
  const selected = [...left, ...right].find((node) => node.key === selectedKey) ?? null;

  const edges = {
    leftNode: gutter + NODE_WIDTH,
    trunkLeft: width / 2 - trunkWidth / 2,
    trunkRight: width / 2 + trunkWidth / 2,
    rightNode: width - gutter - NODE_WIDTH,
  };
  const bandStyle = (node) =>
    selected
      ? { color: COLORS.faded, opacity: 0.55 }
      : { color: node.color, opacity: 0.38 };

  const baseBands = [
    ...left.map((node) => ({
      id: `left-${node.key}`,
      nodeKey: node.key,
      ...bandStyle(node),
      shape: createShape(edges.leftNode, node.y, edges.trunkLeft, node.trunkY, node.height),
    })),
    ...right.map((node) => ({
      id: `right-${node.key}`,
      nodeKey: node.key,
      ...bandStyle(node),
      shape: createShape(edges.trunkRight, node.trunkY, edges.rightNode, node.y, node.height),
    })),
  ];
  const trace = selected
    ? traceSelection({ selected, left, right, links: flow.links, scale, edges })
    : { traced: [], bands: [] };

  return {
    ...sizes,
    width,
    nodeWidth: NODE_WIDTH,
    left,
    right,
    selected,
    isLeftSelected: left.includes(selected),
    traced: trace.traced,
    bands: [...baseBands, ...trace.bands],
    trunk: {
      x: edges.trunkLeft,
      y: (height - scale * flow.total) / 2,
      width: trunkWidth,
      height: scale * flow.total,
    },
  };
}

/** SVG path of a band: a ribbon that curves smoothly between its two ends. */
export function bandPath({ x0, top0, bottom0, x1, top1, bottom1 }) {
  const middle = (x0 + x1) / 2;
  return [
    `M${x0} ${top0}`,
    `C${middle} ${top0} ${middle} ${top1} ${x1} ${top1}`,
    `L${x1} ${bottom1}`,
    `C${middle} ${bottom1} ${middle} ${bottom0} ${x0} ${bottom0}Z`,
  ].join('');
}

/** Splits a label into at most three lines. A longer one ends in "…". */
export function wrapLabel(label, maxLineLength) {
  const lines = [''];
  for (const word of label.split(' ')) {
    const current = lines.at(-1);
    const extended = `${current} ${word}`.trim();
    if (current && extended.length > maxLineLength) lines.push(word);
    else lines[lines.length - 1] = extended;
  }
  return lines.length > 3 ? [...lines.slice(0, 2), `${lines[2]}…`] : lines;
}
