import { useMemo } from 'react';
import { useTooltip } from '../../components/Tooltip';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { COLORS, DIRECTIONS } from '../../lib/constants';
import { formatAmount } from '../../lib/format';
import { MAP_VIEWS, routePath, shapeColor } from '../../lib/map';
import { useCustomsData } from '../../state/CustomsDataContext';
import { useExplorer } from '../../state/ExplorerContext';
import './WorldMap.css';

const LEBANON = 'LB';
const DR_CONGO = 'CD';

/** Tooltip text for a place without a total. */
function missingText(iso2) {
  if (iso2 === DR_CONGO) return 'no entry under this name';
  return iso2 ? 'no records' : 'not listed separately';
}

/** One country, or a small circle for a place too small to draw. */
function MapShape({ shape, circleRadius, className, color, onClick, tooltipProps }) {
  const shared = { className, style: { fill: color }, onClick, ...tooltipProps };
  if (shape.path) return <path d={shape.path} {...shared} />;
  const [cx, cy] = shape.center;
  return <circle cx={cx} cy={cy} r={circleRadius} {...shared} />;
}

/** The marker and label over Lebanon. Sizes shrink with the view, so they look the same in each. */
function LebanonMarker({ center: [x, y], scale }) {
  const isNarrow = useMediaQuery('(max-width: 699.98px)');
  const fontSize = (isNarrow ? 26 : 15) * scale;
  return (
    <g className="world-map__marker">
      <circle
        cx={x}
        cy={y}
        r={4 * scale}
        fill={COLORS.amber}
        stroke="#fff"
        strokeWidth={1.2 * scale}
      />
      <text
        x={x + 8 * scale}
        y={y + fontSize * 0.35}
        fontSize={fontSize}
        strokeWidth={4 * scale}
      >
        Lebanon
      </text>
    </g>
  );
}

/** A line between Lebanon and the selected country, drawn in the direction of trade. */
function TradeRoute({ from, to, partner, scale }) {
  return (
    <g className="world-map__route">
      <path d={routePath(from, to)} pathLength="1" strokeWidth={1.8 * scale} />
      <circle cx={partner[0]} cy={partner[1]} r={3.4 * scale} />
    </g>
  );
}

export function WorldMap({ view, partners, steps, shades, selectedCountryId, onSelectCountry }) {
  const { mapShapes, countryById, countryByIso2 } = useCustomsData();
  const { direction, metric } = useExplorer().filters;
  const tooltip = useTooltip();

  const totalByIso2 = useMemo(
    () => new Map(partners.map(({ key, total }) => [countryById.get(key).iso2, total])),
    [partners, countryById],
  );
  const selectedIso2 =
    selectedCountryId == null ? null : countryById.get(selectedCountryId).iso2;
  const shapeOf = (iso2) => mapShapes.find((shape) => shape.iso2 === iso2);
  const selectedShape = selectedIso2 && shapeOf(selectedIso2);
  const lebanon = shapeOf(LEBANON);

  const { x, y, width, height } = MAP_VIEWS[view];
  const scale = width / 1000;
  const isExport = direction === DIRECTIONS.EXPORTS;

  function renderShape(shape) {
    const { iso2, name } = shape;
    const country = countryByIso2.get(iso2);
    const total = totalByIso2.get(iso2);
    const isLebanon = iso2 === LEBANON;
    const isClickable = Boolean(country) && !isLebanon;
    const amount = total ? formatAmount(total, metric) : missingText(iso2);
    const classNames = [
      'world-map__shape',
      isClickable && 'world-map__shape--clickable',
      shape === selectedShape && 'world-map__shape--selected',
    ];
    return (
      <MapShape
        key={iso2 || name}
        shape={shape}
        circleRadius={Math.max(1.3, 2.8 * scale)}
        className={classNames.filter(Boolean).join(' ')}
        color={shapeColor(iso2, total, steps, shades)}
        onClick={isClickable ? () => onSelectCountry(country.id) : undefined}
        tooltipProps={tooltip(isLebanon ? 'Lebanon' : `${country?.name ?? name}: ${amount}`)}
      />
    );
  }

  // The selected shape comes last in its group, so that its outline is not covered by neighbours.
  const selectedLast = (a, b) => (a === selectedShape) - (b === selectedShape);
  const countries = mapShapes.filter(({ path }) => path).sort(selectedLast);
  const smallPlaces = mapShapes.filter(({ path }) => !path).sort(selectedLast);

  return (
    <svg
      className="world-map"
      viewBox={`${x} ${y} ${width} ${height}`}
      role="img"
      aria-label="World map shaded by trade with Lebanon. The list beside it has the same figures"
    >
      <g>{countries.map(renderShape)}</g>
      <g>{smallPlaces.map(renderShape)}</g>
      {selectedShape && (
        <TradeRoute
          key={`${selectedIso2}-${direction}-${view}`} // draws the line again when any of these change
          from={isExport ? lebanon.center : selectedShape.center}
          to={isExport ? selectedShape.center : lebanon.center}
          partner={selectedShape.center}
          scale={scale}
        />
      )}
      <LebanonMarker center={lebanon.center} scale={scale} />
    </svg>
  );
}
