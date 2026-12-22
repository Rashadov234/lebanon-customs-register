import { CloseButton } from './CloseButton';
import './DetailHeader.css';

/** Title row of every panel that can be closed. `icon` is a flag or a dot. */
export const DetailHeader = ({ icon, title, subtitle, amount, closeLabel, onClose }) => (
  <div className="detail-header">
    {icon}
    <div>
      <h3>{title}</h3>
      {subtitle && <p className="note">{subtitle}</p>}
    </div>
    <div className="detail-header__end">
      {amount && <span className="detail-header__amount">{amount}</span>}
      <CloseButton label={closeLabel} onClick={onClose} />
    </div>
  </div>
);
