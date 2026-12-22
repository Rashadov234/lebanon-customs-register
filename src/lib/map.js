import { COLORS } from './constants';

export const NO_TRADE_COLOR = '#eff3f6';

/** Five shades per direction, from least to most trade. */
export const MAP_SHADES = {
  imports: ['#e4f2f6', '#c5e3eb', '#9dcfdc', '#6fb5c7', '#3f94ab'],
  exports: ['#e5f4ec', '#c8e6d5', '#a2d3b8', '#76bb96', '#489a70'],
  both: ['#e8edf3', '#ccd6e2', '#a9b9cc', '#8097b2', '#577394'],
};

/** Parts of the 1000-wide map drawing that can be shown. */
export const MAP_VIEWS = {
  world: { label: 'World', x: 62, y: 38, width: 900, height: 450 },
  near: { label: 'Europe and Middle East', x: 395, y: 65, width: 300, height: 150 },
};

/** Rounds down to 1, 2 or 5 times a power of ten: 6.1 billion -> 5 billion */
function roundDown(value) {
  const power = 10 ** Math.floor(Math.log10(value));
  return [5, 2, 1].find((step) => step * power <= value * 1.001) * power;
}

/** The four amounts at which the map moves on to a darker shade. */
export function shadeSteps(largestTotal) {
  const top = largestTotal ? roundDown(largestTotal / 5) : 1;
  return [top / 500, top / 50, top / 5, top];
}

export function shapeColor(iso2, total, steps, shades) {
  if (iso2 === 'LB') return COLORS.amber;
  if (!total) return NO_TRADE_COLOR;
  return shades[steps.filter((step) => total >= step).length];
}

/** A curve between two map points that bows upwards. */
export function routePath([fromX, fromY], [toX, toY]) {
  const distance = Math.hypot(fromX - toX, fromY - toY);
  const curveX = (fromX + toX) / 2;
  const curveY = (fromY + toY) / 2 - distance * 0.22;
  return `M${fromX},${fromY}Q${curveX} ${curveY} ${toX},${toY}`;
}
