import './ColorDot.css';

export const ColorDot = ({ color, isLarge = false }) => (
  <i className={`color-dot ${isLarge ? 'color-dot--large' : ''}`} style={{ background: color }} />
);
