import { COLORS, PARTIAL_YEAR } from '../lib/constants';
import { ColorDot } from './ColorDot';
import './Legend.css';
import { t } from '../i18n';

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
  { label: t('legend.cameIn'), color: COLORS.imports },
  { label: t('legend.wentOut'), color: COLORS.exports },
  { label: t('legend.partial', { year: PARTIAL_YEAR }) },
];
