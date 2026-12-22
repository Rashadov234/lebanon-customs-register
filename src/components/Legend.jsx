import { COLORS, PARTIAL_YEAR } from '../lib/constants';
import { ColorDot } from './ColorDot';
import './Legend.css';

/** items: [{ label, color }]. An item without a color is plain text. */
export const Legend = ({ items }) => (
  <div className="legend">
    {items.map(({ label, color }) => (
      <span key={label}>
        {color && <ColorDot color={color} />}
        {label}
      </span>
    ))}
  </div>
);

export const YEAR_COLUMNS_LEGEND = [
  { label: 'Came in', color: COLORS.imports },
  { label: 'Went out', color: COLORS.exports },
  { label: `${PARTIAL_YEAR} is partial` },
];
